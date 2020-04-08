import React from 'react';
import { makeStyles, Container, Typography,  } from '@material-ui/core';
import DeckCard from './deck-card';
import { getMesa, addMesa } from '../services/dataaccess';

const useStyles = makeStyles({
    
    cards: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'flex-start',
        alignItems: 'center',
        alignContent: 'stretch'
    },

    buttons: {
        width: '70%',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 280,
    },

    myCards: {
        display: 'flex'

    },

    title: {
        color: '#FFFFFF'
    },

    divider: {
        backgroundColor: '#FFFFFF',
        flexGrow: 1
    }

})

const Cards = () => {
    const classes = useStyles();
    const [cartas, setCartas] = React.useState([]);
    const [vlMesa, setVlMesa] = React.useState(0);

    React.useEffect( () => {
        const syncCards = async() => {
            getMesa(mesa => {
                setCartas(mesa.cartas);
                setVlMesa(mesa.vrMesa);
            });
        }
        syncCards();
    },[]);

    const handleNovaCarta = () => {
        addMesa(setCartas);
    }

  return <div className={classes.base}>
            <Typography variant="h6" className={classes.title}>Cartas do Dealer</Typography>
            <Container className={classes.myCards}>
                {cartas?.map && cartas.map((carta, i) =>
                    <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
                )}
                { cartas?.length < 5 && <DeckCard  naipe="➕" value="-" onClick={handleNovaCarta}  />}
                <Typography variant="h6" className={classes.title}>{`Valor das apostas: ${vlMesa}💰`}</Typography>
            </Container>
        </div>
}
export default Cards;