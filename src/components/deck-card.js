import React from 'react';
import { makeStyles, Container, Card, Typography, CardHeader, CardContent } from '@material-ui/core';

const useStyles = makeStyles({
    deckCard: {
        width: 100,
        height: 200,
        margin: '20px 20px',
    },

    NaipeValue : {
        width: '100%',
        margin: 'auto'
    }, 
    footerValue : {
        float: 'right',
        marginRight: 10
    }

})

const naipes = ['♠️', '♣️', '♥️', '♦️'];
const values = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'K', 'Q'];

const DeckCard = props => {
    const classes = useStyles();
    const [cardValue, setCardValue ] = React.useState({
            naipe: naipes[Math.floor(Math.random() * naipes.length)]
            , value: values[Math.floor(Math.random() * values.length)]})
    return <Card className={classes.deckCard} >
                <CardContent>
                    <Typography variant="h6" style={{ color: cardValue.naipe == '♥️' || cardValue.naipe == '♦️' ? '#EE111C' :  '#000000' }}> 
                        {cardValue.value}
                    </Typography>
                    
                    <Typography variant="h1" style={{ color: cardValue.naipe == '♥️' || cardValue.naipe == '♦️' ? '#EE111C' :  '#000000' }} className={classes.NaipeValue} > {cardValue.naipe} </Typography>
                    <Typography variant="h6" style={{ color: cardValue.naipe == '♥️' || cardValue.naipe == '♦️' ? '#EE111C' :  '#000000' }} className={classes.footerValue}> 
                        {cardValue.value}
                    </Typography>
                </CardContent>
            </Card>
}
export default DeckCard;