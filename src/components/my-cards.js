import React from 'react';
import { makeStyles, Card, Button, Typography, Container, MenuItem, Select, Divider } from '@material-ui/core';
import { getPlayer, auth } from '../services/dataaccess';
import DeckCard from './deck-card';

const useStyles = makeStyles({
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

const MyCards = () => {
    const classes = useStyles();
    const [cartas, setCartas] = React.useState([]);

    React.useEffect(() => {
        const syncCards = async () => {
            getPlayer(auth.currentUser.uid, values => setCartas(values?.cartas));
        }
        syncCards();
    }, [auth.currentUser.uid]);

    return <div className={classes.base}>
        <Container className={classes.myCards}>
            {cartas?.map && cartas.map((carta, i) =>
                <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
            )}
        </Container>
        <Typography variant="h6" className={classes.title}>Minhas Cartas</Typography>
        <Divider className={classes.divider} />
    </div>
}
export default MyCards;