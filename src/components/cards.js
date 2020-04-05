import React from 'react';
import { makeStyles, Container, Divider, Typography,  } from '@material-ui/core';
import DeckCard from './deck-card';
import { listMesa, addMesa } from '../services/dataaccess';

const useStyles = makeStyles({
    base: {
        backgroundColor: '#EFECCC',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 300,
    },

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
        margin: '10px 2px',
        padding: '10px 10px',
        width: '100%',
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

    React.useEffect( () => {
        const syncCards = async() => {
                const values = await listMesa();
            setCartas(values);
        }
        syncCards();
    },[]);

    const handleNovaCarta = () => {
        addMesa(setCartas);
    }

  return <div className={classes.base}>
            <Container className={classes.myCards}>
                {cartas?.map && cartas.map((carta, i) =>
                    <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
                )}
                { cartas.length < 5 && <DeckCard  naipe="➕" value="-" onClick={handleNovaCarta}  />}
            </Container>
            <Typography variant="h6" className={classes.title}>Cartas do Dealer</Typography>
            <Divider className={classes.divider} />
        </div>
}
export default Cards;