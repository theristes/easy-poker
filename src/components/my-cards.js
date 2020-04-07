import React from 'react';
import { makeStyles, Typography, Container } from '@material-ui/core';
import { getPlayer } from '../services/dataaccess';
import DeckCard from './deck-card';

const useStyles = makeStyles({
    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed',
        margin: '10px 2px',
        padding: '10px 10px',
        width: 350,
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

const MyCards = ({user}) => {
    const classes = useStyles();
    const [cartas, setCartas] = React.useState([]);

    React.useEffect(() => {
        const syncCards = async () => {
            getPlayer(user.uid, values => setCartas(values?.cartas));
        }
        syncCards();
    }, [user.uid]);

    return <div className={classes.base}>
        <Typography variant="h6" className={classes.title}>Minhas Cartas</Typography>
        <Container className={classes.myCards}>
            {cartas?.map && cartas.map((carta, i) =>
                <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
            )}
        </Container>
        
            {/* <Divider className={classes.divider} /> */}
    </div>
}
export default MyCards;