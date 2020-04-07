import React from 'react';
import { makeStyles, Card, Typography, CardContent } from '@material-ui/core';

const useStyles = makeStyles({
    deckCard: {
        width: 40,
        height: 80,
        margin: '4px 4px',

    },

    NaipeValue: {
        width: '100%',
        margin: 'auto'
    },

    cardLineHeader: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'flex-start',
        alignItems: 'baseline',
        alignContent: 'flex-start'
    },

    cardLineCenter: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
    },
    cardLineFooter: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        alignContent: 'flex-end'
    },

    redCard: {
        color: '#EE111C',
    },
    blackCard: {
        color: '#000000',
    }
})


const getCardClassName = classes => naipe => naipe === '♥️' || naipe === '♦️' ? classes.redCard : classes.blackCard;

const MiniDeckCard = ({ naipe, value, onClick }) => {
    const classes = useStyles();
    const getCardClass = getCardClassName(classes);
    return <Card className={classes.deckCard} onClick={onClick} >
                <div className={classes.cardLineHeader}>
                    <Typography variant="caption" className={getCardClass(naipe)}>
                        {value}
                    </Typography>
                </div>
                <div className={classes.cardLineCenter}>
                    <Typography variant="h6" className={getCardClass(naipe)}> {naipe}  </Typography>
                </div>
                <div className={classes.cardLineFooter}>
                    <Typography variant="caption" className={getCardClass(naipe)}>
                        {value}
                    </Typography>
                </div>
            </Card>
}
export default MiniDeckCard;