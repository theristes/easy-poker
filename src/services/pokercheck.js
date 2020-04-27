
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


const detectarStraightFlush = (cartas) => {
    return false;
}



export {detectarRoyalFlush, detectarStraightFlush}