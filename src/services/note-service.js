import { Databases, ID, Query } from "appwrite";
import client from "./appwrite-config";
import { APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID } from "@env";

// 🧠 Vérification connexion
console.log("🔐 Appwrite DB:", APPWRITE_DATABASE_ID);
console.log("🔗 Endpoint:", client.config.endpoint);
console.log("🔎 Collection ID:", APPWRITE_COLLECTION_ID);

const databases = new Databases(client);

// 🔹 Récupérer toutes les notes
export const getNotes = async () => {
  try {
    const response = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_COLLECTION_ID,
      [Query.orderDesc("$createdAt")]
    );
    return response.documents;
  } catch (error) {
    console.error("❌ Erreur chargement notes:", error);
    throw new Error("Impossible de charger les notes.");
  }
};

// 🔹 Créer une note
export const createNote = async (data) => {
  try {
    console.log("📝 Création note:", data);

    // Ensure required timestamp fields exist to match collection schema
    const now = new Date().toISOString();
    const payload = {
      ...data,
      createdAt: data.createdAt || now,   
      updatedAt: data.updatedAt || now,
    };

    const response = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_COLLECTION_ID,
      ID.unique(),
      payload
    );

    console.log("✅ Note créée avec succès:", response);
    return response;
  } catch (error) {
    console.error("❌ Erreur création note:", error);
    // Rethrow the original error to preserve Appwrite's message/code
    throw error;
  }
};

// 🔹 Supprimer une note
export const deleteNote = async (noteId) => {
  if (!noteId) {
    console.error("❌ ID de la note manquant");
    throw new Error("ID de la note manquant.");
  }

  try {
    console.log("🗑️ Suppression de la note:", noteId);

    await databases.deleteDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_COLLECTION_ID,
      noteId
    );

    console.log("✅ Note supprimée avec succès.");
    return true;
  } catch (error) {
    console.error("❌ Erreur suppression note:", error);
    // Rethrow the original error so the UI (and logs) receive the exact Appwrite message/code
    throw error;
  }
};

// 🔹 Modifier une note
export const updateNote = async (noteId, data) => {
  try {
    console.log("✏️ Mise à jour de la note:", noteId, data);

    // Update the updatedAt timestamp so the document matches schema expectations
    const updatedData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };

    const response = await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_COLLECTION_ID,
      noteId,
      updatedData
    );

    console.log("✅ Note mise à jour:", response);
    return response;
  } catch (error) {
    console.error("❌ Erreur mise à jour:", error);
    throw new Error("Impossible de modifier la note.");
  }
};
