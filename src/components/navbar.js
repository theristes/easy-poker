import React from 'react';
import { AppBar, Toolbar, Typography, makeStyles, Button } from '@material-ui/core';
import { useAuthState } from 'react-firebase-hooks/auth';
import { iniciaJogo, auth, authClass, addPlayer, isPartidaIniciada } from '../services/dataaccess'
import { VideogameAsset } from '@material-ui/icons'
import IconTic from '../assets/TIC/iOS/icon_40.png';
import UserInfo from './user-info';
const useStyles = makeStyles({

    icon: {
        marginRight: 2,
    },

    titles: {
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        alignContent: 'center',
    },
    title: {
        marginLeft: 10,
        fontSize: 20,
        marginRight: 10,
    },

    subtitle: {
        fontSize: 15,
    },

    setMargin: {
        marginRight: 20
    },
    iconGame : {
        fontSize: 40
    }

})

const Navbar = () => {
    const classes = useStyles();
    const { _, user } = useAuthState(auth);
    const [jogoIniciado, setJogoIniciado] = React.useState(async () =>{
        return await isPartidaIniciada();
    }) 
    const handleEnter = () => {
        const GoogleProvider = new authClass.GoogleAuthProvider();
        auth.setPersistence(authClass.Auth.Persistence.LOCAL).then(() => {
            auth.signInWithPopup(GoogleProvider).then(value => {
                addPlayer(value.user.uid, value.user.displayName, value.user.photoURL, false);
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
            <img src={IconTic} alt="TIC" />
            <div className={classes.titles}>
                <Typography variant="h6" className={classes.title}>
                    Easy Poker
                    </Typography>
                <Typography variant="h6" className={classes.subtitle}>
                    (O Poker da TIC)
                </Typography>
            </div>


            {!auth.currentUser && (!jogoIniciado) &&
                <Button color="primary" variant="contained" onClick={handleEnter} > Entrar
                    </Button>
            }

            {!!auth.currentUser &&  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleNewGame}
                    className={classes.setMargin}
                    startIcon={<VideogameAsset className={classes.iconGame} />}>
                    Novo Jogo
                </Button>
            }

            {!!auth.currentUser &&
                <UserInfo user={auth.currentUser} onExit={handleExit} />
            }
        </Toolbar>
    </AppBar>
}

export default Navbar;