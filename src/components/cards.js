import React from 'react';
import { makeStyles, Container, Typography,  } from '@material-ui/core';
import DeckCard from './deck-card';
import { getMesa, addMesa } from '../services/dataaccess';
import Winner from '../components/winner-dialog';

const useStyles = makeStyles({
    
    cards: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },

    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed',
        padding: '10px 10px',
        flexGrow: 1,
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
    const [vencedor, setVencedor] = React.useState(null);

    React.useEffect( () => {
        const syncCards = async() => {
            getMesa(mesa => {
                setCartas(mesa.cartas);
                setVencedor(mesa.vencedor);
            });
        }
        syncCards();
    },[]);

    const handleNovaCarta = () => {
        addMesa(setCartas);
    }

  return <div className={classes.base}>
            {vencedor && <Winner  player={vencedor} /> }
            <Typography variant="h6" className={classes.title}>Cartas do Dealer</Typography>
            <Container className={classes.myCards}>
                {cartas?.map && cartas.map((carta, i) =>
                    <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
                )}
                { cartas?.length < 5 && <DeckCard  naipe="➕" value="-" onClick={handleNovaCarta}  />}
            </Container>
        </div>
}
export default Cards;