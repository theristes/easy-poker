import React from 'react';
import { makeStyles, Container, Card, Typography, Button } from '@material-ui/core';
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


})

const Cards = () => {
    const classes = useStyles();
    const [cartas, setCartas] = React.useState([]);
    const [refresh, setRefresh] = React.useState(false);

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

    return <Card className={classes.base} >
        <Typography variant="h6"> Cartas da Mesa</Typography>
        <Container className={classes.buttons}>
        { cartas?.length < 5 && <Button color="primary" variant="contained" onClick={handleNovaCarta}>Nova Carta</Button> }
        </Container>
        <Container className={classes.cards}>
            {cartas?.map && cartas.map( (carta, i) => 
                <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
            ) }
        </Container>
    </Card>
}
export default Cards;