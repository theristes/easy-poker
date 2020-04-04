import React from 'react';
import { makeStyles, Container, Card, Typography } from '@material-ui/core';
import DeckCard from './deck-card';

const useStyles = makeStyles({
    cards: {
        backgroundColor: '#CCCCCC',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 300,
        width: '100%',
    }

})

const Cards = () => {
    const classes = useStyles();
    return <Card className={classes.cards} >

        <Typography variant="h6"> Cartas da Mesa</Typography>
        
        <div style={{ display: 'flex',}}>
            <DeckCard />
            <DeckCard />
            <DeckCard />
            <DeckCard />
            <DeckCard />
        </div>
    </Card>
}
export default Cards;