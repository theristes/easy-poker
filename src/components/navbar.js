import React from 'react';
import { AppBar, Toolbar, Typography, makeStyles, Button, Avatar } from '@material-ui/core';
import { useAuthState } from 'react-firebase-hooks/auth';
import { iniciaJogo, auth, authClass, addPlayer } from '../services/dataaccess'
const useStyles = makeStyles({

    title: {
        flexGrow: 1
    },

    setMargin: { 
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
                addPlayer(value.user.uid, value.user.displayName, value.user.photoURL );
                auth.updateCurrentUser(value.user);
            }).catch(err => {
                alert('Ocorreu um errro, ao entrar');
            })
        })
    }
    const handleExit = () => 
        auth.signOut().then(() => auth.updateCurrentUser(null));

    const handleNewGame = () => {
        iniciaJogo();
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
                    <Button  color="primary"  variant="contained" className={classes.setMargin}  onClick={handleNewGame} > Iniciar Novo Jogo 
                    </Button>}

                    {!!auth.currentUser &&
                    <Avatar src={auth.currentUser.photoURL} className={classes.setMargin}>
                    </Avatar>}

                    {!!auth.currentUser &&
                    <Typography variant="body2" className={classes.setMargin}>
                        Seja bem vindo, { auth.currentUser.displayName }
                    </Typography>}

                    {!!auth.currentUser && 
                    <Button  color="primary"  variant="contained"  onClick={handleExit} > Sair 
                    </Button>}
                </Toolbar>
            </AppBar>
}

export default Navbar;