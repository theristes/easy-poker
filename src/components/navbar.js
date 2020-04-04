import React from 'react';
import { AppBar, Toolbar, Typography, makeStyles } from '@material-ui/core';

const useStyles = makeStyles({
})

const Navbar = () => {
    const classes = useStyles();
    return  <AppBar position="static">
                <Toolbar variant="regular">
                    <Typography variant="h6" color="inherit">
                        Easy Poker - O Poker da TIC
                    </Typography>
                </Toolbar>
            </AppBar>
}

export default Navbar;