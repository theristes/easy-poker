import firebase from "firebase/app";
import "firebase/firestore";
import "firebase/auth";
import "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDyIBD-exzBq8LYTDtjhvIZsI-v_zBxUdQ",
  authDomain: "easy-poker.firebaseapp.com",
  databaseURL: "https://easy-poker.firebaseio.com",
  projectId: "easy-poker",
  storageBucket: "easy-poker.appspot.com",
  messagingSenderId: "861294978029",
  appId: "1:861294978029:web:342ccb0a12e820cce37de4",
};

firebase.initializeApp(firebaseConfig);

const naipes = ["♠️", "♣️", "♥️", "♦️"];
const values = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "K",
  "Q",
];
const db = firebase.firestore();

const iniciaJogo = () => {
  const jogo = { baralho: [] };
  naipes.map((n) =>
    values.map((v) => jogo.baralho.push({ naipe: n, value: v, used: false }))
  );
  db.collection("jogo").doc("baralho").set(jogo).then();
};

const retornaCarta = async () => {
  return await db
    .collection("jogo")
    .doc("baralho")
    .get()
    .then((retorno) => {
      let baralho = retorno.data().baralho;
      const cartasDisponiveis = baralho.filter((carta) => !carta.used);
      const cartaEscolhida =
        cartasDisponiveis[Math.round(Math.random() * cartasDisponiveis.length)];

      baralho = baralho.map((carta) => {
        if (
          carta.naipe === cartaEscolhida.naipe &&
          carta.value === cartaEscolhida.value
        ) {
          carta.used = true;
        }
        return carta;
      });

      db.collection("jogo")
        .doc("baralho")
        .set({ baralho: baralho }, { merge: true })
        .then();

      console.log("------------------------------------");
      console.log(cartaEscolhida);
      console.log("------------------------------------");
      return cartaEscolhida;
    });
};

export { iniciaJogo, retornaCarta };
