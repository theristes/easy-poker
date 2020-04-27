const ESPADA = "♠️";
const PAUS = "♣️";
const COPAS = "♥️";
const OURO = "♦️";

const detectarRoyalFlush = (cartas ) => {
    const detectRoyalFlushNaipe = naipe => 
          cartas.filter(carta => carta.naipe === naipe && carta.value === "A")
                          .filter(carta => carta.naipe === naipe && carta.value === "K")
                          .filter(carta => carta.naipe === naipe && carta.value === "Q")
                          .filter(carta => carta.naipe === naipe && carta.value === "J")
                          .filter(carta => carta.naipe === naipe && carta.value === "10").length === 5  
    
    return  detectRoyalFlushNaipe(ESPADA) || 
            detectRoyalFlushNaipe(PAUS) || 
            detectRoyalFlushNaipe(COPAS) ||
            detectRoyalFlushNaipe(OURO);
}

const detectarStraightFlush = (cartas) => {
    const flush = getFlush(cartas);
    
    if (flush.length === 0)
        return false;

    if ( isSequential(ordenarValues(flush.map(x => x.value)))) 
        return true;
    else
        return false;
}

const detectarQuadra = (cartas) => {

    let _isQuadra = false;
    const detectarQuadraValue = value => 
    [...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
     ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
     ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
     ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length >= 4

    
    let values = cartas.map(x => x.value)
    
    values.map( v => {
        if (detectarQuadraValue(v)) {
            _isQuadra = true;
        }
    })

    return _isQuadra;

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


///////////////// AUXILIAR
const isSequential = values => {

    let _isSequential = true;

    let numbers =  values.map( x => {
        if (x === "A") return 14 
        else if (x === "K") return 13
        else if (x === "Q") return 12
        else if (x === "J" ) return 11
        else return parseInt(x)
    });

    for (let i = 0; i < numbers.length; i++) {
        const n = numbers[i];
        const m = numbers[i+1];
        
        if ((m) && (n+1 !== m)) _isSequential = false; 
    }

    return _isSequential;

}

///////////////// AUXILIAR
const getFlush = (cartas) => {
    let porNaipes =    ({ espadas : cartas.filter( x => x.naipe === ESPADA ),
                          copas : cartas.filter( x => x.naipe === COPAS ),
                          paus : cartas.filter( x => x.naipe === PAUS ),
                          ouro : cartas.filter( x => x.naipe === OURO )
                      });
                      
     if (porNaipes.espadas.length >= 5) return porNaipes.espadas;
     else if (porNaipes.copas.length >= 5) return porNaipes.copas;
     else if (porNaipes.paus.length >= 5) return porNaipes.paus;
     else if (porNaipes.ouro.length >= 5) return porNaipes.ouro;
     else return[];
}

///////////////// AUXILIAR
const ordenarValues = values => {
    let numbers =  values.map( x => {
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


export {detectarRoyalFlush, detectarStraightFlush, detectarQuadra, detectarFullHouse, detectarFlush, detectarSequencia, detectarTrinca, detectarDoisPares, detectarPar, detectarCartaAlta}