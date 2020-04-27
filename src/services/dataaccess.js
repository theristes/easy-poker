import firebase from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import "firebase/storage";
import _ from "lodash";
import {detectarRoyalFlush, detectarStraightFlush, detectarQuadra, detectarFullHouse, detectarFlush, detectarSequencia, detectarTrinca, detectarDoisPares, detectarPar, detectarCartaAlta}from './pokercheck';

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

const authClass = firebase.auth;
const auth = firebase.auth();

const naipes = ["♠️", "♣️", "♥️", "♦️"];
const values = [
  "A",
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

const iniciaJogo = (valor) => {
  const jogo = { baralho: [] };
  naipes.map((n) =>
    values.map((v) => jogo.baralho.push({ naipe: n, value: v, used: false }))
  );
  db.collection("jogo").doc("baralho").set(jogo).then();
  db.collection("jogo")
    .doc("mesa")
    .set({
      cartas: [],
      jogoIniciado: true,
      allIn: false,
      vrMesa: 0,
      vrMenorBolso: parseInt(valor),
      vrTurno: 10,
    })
    .then();
  db.collection("jogo")
    .doc("players")
    .get()
    .then(async (retorno) => {
      let players = retorno.data().players;
      const promises = players.map(async (player) => {
        player.cartas = [];
        player.cartas.push(await retornaCarta());
        player.cartas.push(await retornaCarta());
        //player.meuTurno = false;
        player.vrApostado = 0;
        player.mostrarCartas = false;
        player.vrBolso = parseInt(valor);
        player.flToFora = false;
        return player;
      });

      players = await Promise.all(promises);

      db.collection("jogo")
        .doc("players")
        .set({ players: players }, { merge: true })
        .then();
    });
};

const iniciaPartida = () => {
  const jogo = { baralho: [] };
  naipes.map((n) =>
    values.map((v) => jogo.baralho.push({ naipe: n, value: v, used: false }))
  );
  db.collection("jogo").doc("baralho").set(jogo).then();
  db.collection("jogo")
    .doc("mesa")
    .set({
      cartas: [],
      allIn: false,
      vrMesa: 0,
      vrTurno: 10,
      jogoIniciado: true,
      vencedor: null,
    })
    .then();

  db.collection("jogo")
    .doc("players")
    .get()
    .then(async (retorno) => {
      let players = retorno.data().players;
      const promises = players.map(async (player) => {
        player.cartas = [];
        player.cartas.push(await retornaCarta());
        player.cartas.push(await retornaCarta());
        player.vrApostado = 0;
        player.mostrarCartas = false;
        player.flToFora = false;
        return player;
      });

      players = await Promise.all(promises);

      db.collection("jogo")
        .doc("players")
        .set({ players: players }, { merge: true })
        .then(() => nextPlayer());
    });
};

const isPartidaIniciada = () => {
  return db
    .collection("jogo")
    .doc("mesa")
    .get()
    .then((retorno) => {
      return retorno.data().jogoIniciado;
    });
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
      return cartaEscolhida;
    });
};

const addMesa = async (cb) => {
  const carta = await retornaCarta();
  db.collection("jogo")
    .doc("mesa")
    .get()
    .then((retorno) => {
      let cartas = retorno.data().cartas;
      cartas.push(carta);
      db.collection("jogo")
        .doc("mesa")
        .set({ cartas: cartas }, { merge: true })
        .then(() => cb(cartas));
    });
};

const getMesa = (cb) => {
  return db
    .collection("jogo")
    .doc("mesa")
    .onSnapshot({ includeMetadataChanges: true }, (retorno) =>
      cb(retorno.data())
    );
};

const addPlayer = async () => {
  try {
    const getUser = async() => {
      const GoogleProvider = new authClass.GoogleAuthProvider();
      await auth.setPersistence(authClass.Auth.Persistence.LOCAL);
      const userSigned = await auth.signInWithPopup(GoogleProvider);
      return userSigned.user;
    }

    let user = auth.currentUser;
    if (!user) user = await getUser();
    
    const { uid, displayName, photoURL } = user;

    const retorno = await db.collection("jogo").doc("players").get();
    let players = retorno.data().players;

    const existePlayer = players.filter((p) => p.UID === uid);
    if (existePlayer.length === 0) {
      if (!(await isPartidaIniciada())) {
        let cartas = [];
        cartas.push(await retornaCarta());
        cartas.push(await retornaCarta());
        const player = {
          UID: uid,
          name: displayName,
          urlPhoto: photoURL,
          cartas,
          meuTurno: false,
          vrApostado: 0,
          vrBolso: 1000,
          flToFora: false,
        };
        players.push(player);
        await db.collection("jogo").doc("players").set({ players: players }, { merge: true });
        return player;
      }
      return false;
    }
    return existePlayer[0];
  } catch (error) {
    alert(`Erro na hora de entrar ${error}`);
    return false;
  }

};

const delPlayer = (UID, cb) => {
  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      let players = retorno.data().players;
      _.remove(players, (p) => p.UID === UID);
      db.collection("jogo")
        .doc("players")
        .set({ players: players }, { merge: true })
        .then(() => cb(players));
    });
};

const exitPlayer = async (UID, cb) => {
  
  let retorno = await db.collection("jogo").doc("players").get();
  let players = retorno.data().players;
  _.remove(players, (p) => p.UID === UID);
      
  await auth.signOut();
  await db.collection("jogo").doc("players").set({ players: players }, { merge: true });

  if (players.length == 0) {
    let _retorno = await db.collection("jogo").doc("mesa").get();
    let mesa = _retorno.data();
    mesa = {...mesa, jogoIniciado : false };
    db.collection("jogo").doc("mesa").set(mesa);
  }
  
};

const getPlayer = (UID, cb) => {
  return db
    .collection("jogo")
    .doc("players")
    .onSnapshot({ includeMetadataChanges: true }, (retorno) => {
      let players = retorno.data()?.players;
      players ? cb(players.filter((p) => p.UID === UID)[0]) : cb(() => { });
    });
};

const nextPlayer = () => {
  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      let players = retorno.data().players;
      let playersJogando = retorno.data().players.filter((p) => !p.flToFora);

      const index = playersJogando.findIndex((p) => p.meuTurno);
      if (index >= 0 && index < playersJogando.length - 1) {
        playersJogando[index].meuTurno = false;
        playersJogando[index + 1].meuTurno = true;
      } else {
        playersJogando[0].meuTurno = true;
        if (playersJogando.length !== 1)
          playersJogando[playersJogando.length - 1].meuTurno = false;
      }

      players = players.map((p) => {
        const achou = playersJogando.find((pb) => pb.UID === p.UID);
        if (achou) {
          return achou;
        }
        return p;
      });

      db.collection("jogo")
        .doc("players")
        .set({ players: players }, { merge: true })
        .then();
    });
};

const pagarPlayer = (UID) => {
  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      let players = retorno.data().players;
      const player = players.filter((p) => p.UID === UID)[0];
      db.collection("jogo")
        .doc("mesa")
        .get()
        .then((retorno) => {
          let mesa = retorno.data();
          mesa.vrMesa = mesa.vrMesa + (mesa.vrTurno - player.vrApostado);
          player.vrBolso = player.vrBolso - (mesa.vrTurno - player.vrApostado);
          player.vrApostado = mesa.vrTurno;

          mesa.allIn = player.vrBolso === 0 ? true : false;

          if (player.vrBolso < mesa.vrMenorBolso) {
            mesa.vrMenorBolso = player.vrBolso;
          }

          players = players.map((p) => {
            if (player.UID === p.UID) {
              return player;
            }
            return p;
          });

          db.collection("jogo").doc("mesa").set(mesa).then();
          db.collection("jogo")
            .doc("players")
            .set({ players: players }, { merge: true })
            .then(() => nextPlayer());
        });
    });
};

const aumentarPlayer = (UID, valor) => {
  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      let players = retorno.data().players;
      const player = players.filter((p) => p.UID === UID)[0];
      db.collection("jogo")
        .doc("mesa")
        .get()
        .then((retorno) => {
          let mesa = retorno.data();
          //valor = 10
          //vrTurno = 100
          //vrMesa = 350
          //vrApostado = 50
          //vrBolso = 950
          valor = parseInt(valor);
          mesa.vrTurno = mesa.vrTurno + valor;
          //vrTurno = 110
          mesa.vrMesa = mesa.vrMesa + (mesa.vrTurno - player.vrApostado);
          //vrMesa = 410
          player.vrBolso = player.vrBolso - (mesa.vrTurno - player.vrApostado);
          player.vrApostado = mesa.vrTurno;

          mesa.allIn = valor === 0 || player.vrBolso === 0 ? true : false;

          if (player.vrBolso < mesa.vrMenorBolso) {
            mesa.vrMenorBolso = player.vrBolso;
          }

          players = players.map((p) => {
            if (player.UID === p.UID) {
              return player;
            }
            return p;
          });

          db.collection("jogo").doc("mesa").set(mesa).then();
          db.collection("jogo")
            .doc("players")
            .set({ players: players }, { merge: true })
            .then(() => nextPlayer());
        });
    });
};

const obterMeuResultado = data => {
  const { players, playersCartas, mesaCartas } = data;
  let cartas = [...playersCartas, ...mesaCartas];

  let resultado = {
      cartaAlta : { naipe: "?", used: false, value: "?" },
      pontos : 0,
      valorCarta: 0
  }

  let cartaAlta = detectarCartaAlta(cartas);
  if (cartaAlta) resultado = cartaAlta;

  let par = detectarPar(cartas);
  if (par) resultado = par;

  let doisPares = detectarDoisPares(cartas);
  if (doisPares) resultado = doisPares;

  let trinca = detectarTrinca(cartas);
  if (trinca) resultado = trinca;

  let sequencia = detectarSequencia(cartas);
  if (sequencia) resultado = sequencia;
  
  let flush = detectarFlush(cartas);
  if (flush) resultado = flush;

  let fullHouse = detectarFullHouse(cartas);
  if (fullHouse) resultado = fullHouse;

  let quadra = detectarQuadra(cartas);
  if (quadra) resultado = quadra;
  
  let straightFlush = detectarStraightFlush(cartas);
  if (straightFlush) resultado = straightFlush;

  let royalFlush = detectarRoyalFlush(cartas);
  if (royalFlush) resultado = royalFlush;

  return resultado;
}

const mostrarCartasPlayer = (UID) => {

  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      db.collection("jogo")
      .doc("mesa")
      .get()
      .then( _retorno => {
        let players = retorno.data().players;
        let mesaCartas = _retorno.data().cartas;

        const player = players.filter((p) => p.UID === UID)[0];
        player.mostrarCartas = true;
        player.meuResultado = obterMeuResultado({
                              players: players
                              , playerCartas: player.cartas
                              , mesaCartas: mesaCartas});
        players = players.map((p) => (player.UID === p.UID) ? player : p  );
        db.collection("jogo")
          .doc("players")
          .set({ players: players }, { merge: true });
      })
    });
};

const desistirPlayer = (UID) => {
  db.collection("jogo")
    .doc("players")
    .get()
    .then((retorno) => {
      let players = retorno.data().players;
      const player = players.filter((p) => p.UID === UID)[0];
      player.flToFora = true;
      player.meuTurno = false;

      const listPlayer = players.filter((p) => !p.flToFora);
      if (listPlayer.length === 1) {
        const vencedor = listPlayer[0];
        db.collection("jogo")
          .doc("mesa")
          .get()
          .then((retorno) => {
            let mesa = retorno.data();
            vencedor.vrBolso = vencedor.vrBolso + mesa.vrMesa;

            db.collection("jogo")
              .doc("mesa")
              .set({ vencedor: vencedor }, { merge: true })
              .then();

            players = players.map((p) => {
              if (player.UID === p.UID) {
                return player;
              }
              if (vencedor.UID === p.UID) {
                return vencedor;
              }
              return p;
            });

            db.collection("jogo")
              .doc("players")
              .set({ players: players }, { merge: true })
              .then();
          });
      } else {
        players = players.map((p) => {
          if (player.UID === p.UID) {
            return player;
          }
          return p;
        });

        db.collection("jogo")
          .doc("players")
          .set({ players: players }, { merge: true })
          .then(() => nextPlayer());
      }
    });
};

const getCardsPlayer = (UID) => {
  return db
    .collection("jogo")
    .doc("players")
    .get()
    .then(async (retorno) => {
      let players = retorno.data().players;
      const player = players.filter((p) => p.UID === UID)[0];
      player.cartas = [];
      player.cartas.push(await retornaCarta());
      player.cartas.push(await retornaCarta());
      player.mostrarCartas = false;
      players = players.map((p) => {
        if (player.UID === p.UID) {
          return player;
        }
        return p;
      });

      db.collection("jogo")
        .doc("players")
        .set({ players: players }, { merge: true })
        .then();

      return player;
    });
};

const listPlayer = (cb) => {
  return db
    .collection("jogo")
    .doc("players")
    .onSnapshot({ includeMetadataChanges: true }, (retorno) =>
      cb(retorno.data()?.players)
    );
};

export {
  iniciaJogo,
  iniciaPartida,
  isPartidaIniciada,
  addMesa,
  retornaCarta,
  getMesa,
  addPlayer,
  getPlayer,
  delPlayer,
  exitPlayer,
  getCardsPlayer,
  listPlayer,
  nextPlayer,
  pagarPlayer,
  aumentarPlayer,
  desistirPlayer,
  mostrarCartasPlayer,
};
