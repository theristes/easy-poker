
const detectarRoyalFlush = (cartas ) => {
    const detectRoyalFlushNaipe = naipe => 
          cartas.filter(carta => carta.naipe === naipe && carta.value === "A")
                          .filter(carta => carta.naipe === naipe && carta.value === "K")
                          .filter(carta => carta.naipe === naipe && carta.value === "Q")
                          .filter(carta => carta.naipe === naipe && carta.value === "J")
                          .filter(carta => carta.naipe === naipe && carta.value === "10").length === 5  
    
    return detectRoyalFlushNaipe("♠️") || detectRoyalFlushNaipe("♣️") || detectRoyalFlushNaipe("♥️") ||
    detectRoyalFlushNaipe("♦️");
}


const ordenarCartas = cartas => {
   let numbers =  cartas.map( x => {
            if (x === "A") return 14 
            else if (x === "K") return 13
            else if (x === "Q") return 12
            else if (x === "J" ) return 11
            else return parseInt(x)
        });

   numbers = numbers.sort((a,b) => a-b);

   return numbers.map( x => {
        if (x === 14) return "A"
        else if (x === 13) return "K"
        else if (x === 12) return "Q"
        else if (x === 11 ) return  "J"
        else return `${x}`
    });
}


const detectarStraightFlush = (cartas) => {

    return false;
}

const detectarQuadra = (cartas) => {
    return false;
}

const detectarFullHouse = (cartas) => {
    return false;
}

const detectarFlush = (cartas) => {
    return false;
}

const detectarSequencia = (cartas) => {
    return false;
}

const detectarTrinca = (cartas) => {
    return false;
}

const detectarDoisPares = (cartas) => {
    return false;
}

const detectarPar = (cartas) => {
    return false;
}
const detectarCartaAlta = (cartas) => {
    return false;
}

export {detectarRoyalFlush, detectarStraightFlush, detectarQuadra, detectarFullHouse, detectarFlush, detectarSequencia, detectarTrinca, detectarDoisPares, detectarPar, detectarCartaAlta}