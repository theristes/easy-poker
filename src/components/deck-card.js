import React from 'react';
import { makeStyles, Container, Card, Typography, CardHeader, CardContent } from '@material-ui/core';

const useStyles = makeStyles({
    deckCard: {
        width: 100,
        height: 200,
        margin: '20px 20px',

    },

    NaipeValue: {
        width: '100%',
        margin: 'auto'
    },

    cardLineHeader : {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        alignContent: 'flex-start',
    },

    cardLineCenter : {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',  
    },
    cardLineFooter : {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        alignContent: 'flex-end',
    },

    footerValue: {
        float: 'right',
        marginRight: 10
    },
    redCard : {
        color: '#EE111C'
    }, 
    blackCard : {
        color : '#000000'
    }
})


const getCardClassName = classes => naipe => naipe == '♥️' || naipe == '♦️' ? classes.redCard :classes.blackCard;

const DeckCard = ({naipe, value, onClick}) => {
    const classes = useStyles();
    const getCardClass = getCardClassName(classes);
    return <Card elevation={10} className={classes.deckCard} onClick={onClick} >
        <CardContent>
            <div className={classes.cardLineHeader}>
                <Typography variant="h6" className={getCardClass(naipe)}>
                    {value}
                </Typography>
                <Typography variant="h6" className={getCardClass(naipe)}>
                    {value}
                </Typography>
            </div>
            <div className={classes.cardLineCenter}>
                <Typography variant="h1" className={getCardClass(naipe)}> {naipe}  </Typography>
            </div>
            <div className={classes.cardLineFooter}>
                <Typography variant="h6" className={getCardClass(naipe)}>
                    {value}
                </Typography>
                <Typography variant="h6" className={getCardClass(naipe)}>
                    {value}
                </Typography>
            </div>
        </CardContent>
    </Card>
}
export default DeckCard;