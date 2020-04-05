import React from 'react';
import { nextPlayer, getPlayerm, auth, getPlayer } from '../services/dataaccess';
import { Container, Select, makeStyles, Card, Typography, MenuItem, Button } from '@material-ui/core';

const useStyles = makeStyles(theme => ({
    base: {
        // backgroundColor: '#EFECCC',
        display: 'float',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 550,
        width: 220,
        left: 1170,
        top: 100,
        position: 'absolute'
    },
    buttons: {
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    button: {
        width: 200,
        marginTop: 10
    },
    select: {
        width: 200,
        marginTop: 10
    },
    subtitle: {
        marginTop: 4,
        fontFamily: theme.typography.fontFamily,
        fontSize: 16,
    }
}))

const Logs = () => {
    const classes = useStyles();

    React.useEffect(() => {
    }, []);

    return <Card className={classes.base} >
        <Typography variant="h6">Logs</Typography>
    </Card>
}

export default Logs;