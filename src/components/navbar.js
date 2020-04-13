import React from 'react';
import { AppBar, Toolbar, Typography, makeStyles, Button } from '@material-ui/core';
import { auth, authClass, addPlayer, iniciaPartida, delPlayer } from '../services/dataaccess'
import NewGame from '../components/new-game-dialog';
import IconTic from '../assets/TIC/iOS/icon_40.png';
import UserInfo from './user-info';
import { VideogameAssetOutlined } from '@material-ui/icons';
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
    },
    navbar : {
        marginBottom: 10,
        flexGrow: 1,
    },
    toolbar : {
        flexGrow: 1,
    }

})

const Navbar = ({user}) => {
    const classes = useStyles();
    const handleEnter = () => {
        const GoogleProvider = new authClass.GoogleAuthProvider();
        auth.setPersistence(authClass.Auth.Persistence.LOCAL).then(() => {
            auth.signInWithPopup(GoogleProvider).then(value => {
                addPlayer(value.user.uid, value.user.displayName, value.user.photoURL);
                auth.updateCurrentUser(value.user);
            }).catch(err => {
                alert('Ocorreu um errro, ao entrar');
            })
        })
    }
    const handleExit = () =>
    delPlayer( auth.currentUser.uid, () => 
        auth.signOut().then(() => auth.updateCurrentUser(null)));

    const handleIniciarPartida = () => {
        iniciaPartida();
    };

    return <AppBar position="static" className={classes.navbar}>
        <Toolbar variant="regular"className={classes.toolbar}>
            <img src={IconTic} alt="TIC" />
            <div className={classes.titles}>
                <Typography variant="h6" className={classes.title}>
                    Easy Poker
                    </Typography>
                <Typography variant="h6" className={classes.subtitle}>
                    (O Poker da TIC)
                </Typography>
            </div>

            {!user && 
                <Button color="primary" variant="contained" onClick={handleEnter} > Entrar
                    </Button>
            }

            {!!user &&  
                <NewGame/>
            }
            {!!user  &&

            <Button
            variant="contained"
            color="primary"
            onClick={handleIniciarPartida}
            className={classes.setMargin}
            startIcon={<VideogameAssetOutlined className={classes.iconGame} />}>
            Iniciar Partida
            </Button>
            }

            {!!user &&
                <UserInfo user={user} onExit={handleExit} />
            }
        </Toolbar>
    </AppBar>
}

export default Navbar;