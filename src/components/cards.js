import React from 'react';
import { makeStyles, Container, Card, Typography } from '@material-ui/core';
import DeckCard from './deck-card';

const useStyles = makeStyles({
    base: {
        backgroundColor: '#EFECCC',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 300,
    },

    cards : {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        alignContent: 'stretch'
    }


})

const Cards = () => {
    const classes = useStyles();
    return <Card className={classes.base} >
        <Typography variant="h6"> Cartas da Mesa</Typography>
        <Container className={classes.cards}>
            <DeckCard />
            <DeckCard />
            <DeckCard />
            <DeckCard />
            <DeckCard />
        </Container>
    </Card>
}
export default Cards;