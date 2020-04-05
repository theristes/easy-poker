import React from 'react';
import { makeStyles, Container, Card, Typography } from '@material-ui/core';

const useStyles = makeStyles({
    cards : {
        backgroundColor: '#EFECCC',
        margin: '10px 2px',
        padding: '10px 10px',
        width: '50%',
    }
    
})

const Players = () => {
const classes = useStyles();
return <Card className={classes.cards} >
    <Typography variant="h6">Jogadores</Typography>
    </Card>
}

export default Players;