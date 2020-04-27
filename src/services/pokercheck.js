/*  Info to test 
 const check = require('./services/pokercheck.js');
 const mock = require('./test/mock.js');
 */

const ESPADA = "♠️";
const PAUS = "♣️";
const COPAS = "♥️";
const OURO = "♦️";

const detectarRoyalFlush = (cartas) => {
    const detectRoyalFlushNaipe = naipe => {
       if  ([...cartas.filter(carta => carta.naipe === naipe && carta.value === "A"),
           ...cartas.filter(carta => carta.naipe === naipe && carta.value === "K"),
           ...cartas.filter(carta => carta.naipe === naipe && carta.value === "Q"),
           ...cartas.filter(carta => carta.naipe === naipe && carta.value === "J"),
           ...cartas.filter(carta => carta.naipe === naipe && carta.value === "10")].length === 5 ) {
               return { active: true, naipe: naipe }
           } else {
               return { active: false, naipe: naipe }
           }
    }

    let royalFlush = detectRoyalFlushNaipe(ESPADA);
    if (!royalFlush.active) royalFlush = detectRoyalFlushNaipe(PAUS);
    if (!royalFlush.active) royalFlush = detectRoyalFlushNaipe(COPAS);
    if (!royalFlush.active) royalFlush = detectRoyalFlushNaipe(OURO);


    if (royalFlush.active) 
       return {
           valorCarta: 14,
           cartaAlta : makeCarta(royalFlush.naipe,"A"),
           pontos: 10,
       }
    else
       return false;

    
}

const detectarStraightFlush = (cartas) => {
    const flush = getFlush(cartas);
    
    if (flush.length === 0)
        return false;

    let flushOrdenado = ordenarCartas(flush);

    if ( isSequential(flushOrdenado.map(x => x.value)) ) {
        let cartaAlta = flushOrdenado.pop();

        return ({
            valorCarta: valueToNumber(cartaAlta.value),
            cartaAlta: cartaAlta,
            pontos: 9,
        })
    }
    else
        return false;
}

const detectarQuadra = (cartas) => {

    const detectarQuadraValue = value => 
        ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
        ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
        ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
        ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length === 4 )

    let cartaQuadra = cartas.filter(x => detectarQuadraValue(x.value)).pop();

    if (!cartaQuadra)  return false;

    return { valorCarta: valueToNumber(cartaQuadra.value),
             cartaAlta: cartaQuadra,
             pontos: 8 
           }
    
}

const detectarFullHouse = (cartas) => {

    const detectarTrincaValue = value => 
    ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
    ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length === 3 )

    const detectarParValue = value => 
    ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
    ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length >= 2 )


     let cartasTrinca = cartas.filter(x => detectarTrincaValue(x.value));
     let trincaValue = cartasTrinca[0].value;
     let cartasPar = cartas.filter(x => x.value !== trincaValue && detectarParValue(x.value) );
     
     if ( cartasTrinca.length === 0)
        return false;

    if (cartasPar.length === 0)
        return false;

    let fullHouseOrdenado = ordenarCartas([...cartasPar, ...cartasTrinca]);
    let cartaAlta = fullHouseOrdenado.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 7,
    });

}

const detectarFlush = (cartas) => {
    const flush = getFlush(cartas);
    
    if (flush.length === 0)
        return false;

    let flushOrdenado = ordenarCartas(flush);
    let cartaAlta = flushOrdenado.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 6,
    })

}

const detectarSequencia = (cartas) => {

    let cartasOrdenadas = ordenarCartas(cartas);

    if ( isSequential(cartasOrdenadas.map(x => x.value)) ) {
        let cartaAlta = cartasOrdenadas.pop();
        return ({
            valorCarta: valueToNumber(cartaAlta.value),
            cartaAlta: cartaAlta,
            pontos: 5,
        })
    } else {
        return false;
    }
}

const detectarTrinca = (cartas) => {
    const detectarTrincaValue = value => 
    ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
    ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length === 3 )

     let cartasTrinca = cartas.filter(x => detectarTrincaValue(x.value));
     
     if ( cartasTrinca.length === 0)
        return false;

    let cartaAlta = cartasTrinca.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 4,
    });

}

const detectarDoisPares = (cartas) => {

    const detectarParValue = value => 
    ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
    ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length === 2 )


     let cartasFirstPar = cartas.filter(x => detectarParValue(x.value));
     let firstParValue = cartasFirstPar[0].value;
     let cartasSecondPar = cartas.filter(x => x.value !== firstParValue && detectarParValue(x.value) );
     
     if ( cartasFirstPar.length === 0)
        return false;

    if ( cartasSecondPar.length === 0)
        return false;

    let cartasOrdenadas = ordenarCartas([...cartasFirstPar, ...cartasSecondPar]);
    let cartaAlta = cartasOrdenadas.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 3,
    });
}

const detectarPar = (cartas) => {
    
    const detectarParValue = value => 
    ([...cartas.filter(carta => carta.naipe === ESPADA && carta.value === value),
    ...cartas.filter(carta => carta.naipe === COPAS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === PAUS && carta.value === value),
    ...cartas.filter(carta => carta.naipe === OURO && carta.value === value)].length === 2 )


     let cartasPar = cartas.filter(x => detectarParValue(x.value));
    
    if ( cartasPar.length === 0)
        return false;

    let cartasOrdenadas = ordenarCartas(cartasPar);
    let cartaAlta = cartasOrdenadas.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 2,
    });
}

const detectarCartaAlta = (cartas) => {

    let cartasOrdenadas = ordenarCartas(cartas);
    let cartaAlta = cartasOrdenadas.pop();

    return ({
        valorCarta: valueToNumber(cartaAlta.value),
        cartaAlta: cartaAlta,
        pontos: 1,
    });
}


///////////////// AUXILIAR
const isSequential = values => {

    let _isSequential = true;

    let numbers =  valuesToNumbers(values);

    numbers = numbers.slice(0,5);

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
const makeCarta = (naipe, value) => ({ naipe: naipe, used: true, value: value });

///////////////// AUXILIAR
const valueToNumber = x => {
    if (x === "A") return 14 
    else if (x === "K") return 13
    else if (x === "Q") return 12
    else if (x === "J" ) return 11
    else return parseInt(x)
}

///////////////// AUXILIAR
const numberTovalue = x => {
    if (x === 14) return "A"
    else if (x === 13) return "K"
    else if (x === 12) return "Q"
    else if (x === 11 ) return  "J"
    else return `${x}`
}

///////////////// AUXILIAR
const valuesToNumbers = values => values.map(valueToNumber);

///////////////// AUXILIAR
const numbersToValues = numbers =>  numbers.map(numberTovalue);

///////////////// AUXILIAR
const addValorCartas = cartas => cartas.map( x =>  ({ valorCarta:valueToNumber(x.value), ...x }))

///////////////// AUXILIAR
const removeValorCartas = cartas => cartas.map( x => makeCarta(x.naipe, x.value));
 
///////////////// AUXILIAR
const ordenarCartas = cartas => {
    let _cartas = addValorCartas(cartas);
    _cartas = _cartas.sort((a,b) => a.valorCarta - b.valorCarta );
    return removeValorCartas(_cartas);
}

 module.exports = {detectarRoyalFlush, detectarStraightFlush, detectarQuadra, detectarFullHouse, detectarFlush, detectarSequencia, detectarTrinca, detectarDoisPares, detectarPar, detectarCartaAlta}