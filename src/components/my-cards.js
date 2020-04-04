import React from 'react';
import { makeStyles, Card, Button, Typography } from '@material-ui/core';
import DeckCard from './deck-card';

const useStyles = makeStyles({
    cards : {
        margin: '10px 2px',
        padding: '10px 10px',
        width: '50%',
        height: 300,
    }
    
})

const MyCards = () => {
const classes = useStyles();
return <Card className={classes.cards} >
        <Typography variant="h6">Minhas Cartas</Typography>
        <Button color="primary" variant="contained">Apostar</Button>
        <Button color="secondary"  variant="contained">Dobrar</Button>
        <Button color="danger"  variant="contained">Sair</Button>
        <div style={{display: 'flex'}}>
            <DeckCard/>
            <DeckCard/>
        </div>
    </Card>
}
export default MyCards;