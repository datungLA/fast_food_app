import {Account, Avatars, Client, Databases, ID, Query} from "react-native-appwrite";
import {CreateUserParams, SignInParams} from "@/components/type";

export const appwriteConfig = {
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
    platform: "com.jsm.foodordering",
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
    databaseId: '69f6d7ab0007ae30c1c1',
    userCollectionId: 'user',
}

export const client = new Client();
client
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setPlatform(appwriteConfig.platform)
export const account = new Account(client);
export const databases = new Databases(client);
const avatars = new Avatars(client);

export const createUser = async ({email, password, name}: CreateUserParams)=> {
    try {
        const newAccount = await account.create({userId: ID.unique(), email: email, password: password, name: name});
        if(!newAccount) throw Error;

        await signIn({email, password});
        const avatarUrl = avatars.getInitialsURL(name);
        return await databases.createDocument({
            databaseId: appwriteConfig.databaseId,
            collectionId: appwriteConfig.userCollectionId,
            documentId: ID.unique(),
            data: {email, name, accountId: newAccount.$id, avatar: avatarUrl}
        });
    } catch (e) {
        throw new Error(e as string);
    }
}
export const signIn = async ({email, password} : SignInParams) => {
    try {
        const session = await account.createEmailPasswordSession({email: email, password: password});
    } catch (e) {
        throw new Error(e as string);
    }
}
export const getCurrentUser = async () => {
    try {
        const currentAccount = await account.get();
        if(!currentAccount) throw Error;
        const currentUser = await databases.listDocuments({
            databaseId: appwriteConfig.databaseId,
            collectionId: appwriteConfig.userCollectionId,
            queries: [Query.equal('accountId', currentAccount.$id)]
        })
        if(!currentAccount) throw Error;
        return currentUser.documents[0];
    } catch (e) {
        console.log(e);
        throw new Error(e as string);
    }
}