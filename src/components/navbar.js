import React from 'react';
import { AppBar, Toolbar, Typography, makeStyles, Button, Avatar } from '@material-ui/core';
import { useAuthState } from 'react-firebase-hooks/auth';
import auth, { authClass } from '../services/auth';


const useStyles = makeStyles({

    title: {
        flexGrow: 1
    },

    avatar: { 
        marginRight: 20
    }

})

const Navbar = () => {
    const classes = useStyles();
    const { _, user } = useAuthState(auth);
    const handleEnter = () => {
        const GoogleProvider = new authClass.GoogleAuthProvider();
        auth.setPersistence(authClass.Auth.Persistence.LOCAL).then(() => {
            auth.signInWithPopup(GoogleProvider).then(value => {
                auth.updateCurrentUser(value.user);
            }).catch(err => {
                alert('Ocorreu um errro, ao entrar');
            })
        })
    }
    const handleExit = () => 
        auth.signOut().then(() => auth.updateCurrentUser(null));

    const handleNewGame = () => {

    };
    
    return <AppBar position="static" className={classes.flexGrow}>
                <Toolbar variant="regular">
                    <Typography variant="h6" className={classes.title}>
                        Easy Poker - O Poker da TIC
                    </Typography>
                    {!auth.currentUser && 
                    <Button  color="primary" variant="contained"  onClick={handleEnter} > Entrar 
                    </Button>}


                    {!!auth.currentUser && 
                    <Button  color="primary"  variant="contained"  onClick={handleNewGame} > Iniciar Novo Jogo 
                    </Button>}

                    {!!auth.currentUser &&
                    <Avatar src={auth.currentUser.photoURL} className={classes.avatar}>
                    </Avatar>}

                    {!!auth.currentUser &&
                    <Typography variant="body2" className={classes.avatar}>
                        Seja bem vindo, { auth.currentUser.displayName }
                    </Typography>}

                    {!!auth.currentUser && 
                    <Button  color="primary"  variant="contained"  onClick={handleExit} > Sair 
                    </Button>}
                </Toolbar>
            </AppBar>
}

export default Navbar;