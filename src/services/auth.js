import firebase from 'firebase/app';
import 'firebase/firestore';
import 'firebase/auth';
import 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyDyIBD-exzBq8LYTDtjhvIZsI-v_zBxUdQ",
    authDomain: "easy-poker.firebaseapp.com",
    databaseURL: "https://easy-poker.firebaseio.com",
    projectId: "easy-poker",
    storageBucket: "easy-poker.appspot.com",
    messagingSenderId: "861294978029",
    appId: "1:861294978029:web:342ccb0a12e820cce37de4"
  };

firebase.initializeApp(firebaseConfig);

export const authClass = firebase.auth; 
export default firebase.auth();