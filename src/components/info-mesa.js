import { makeStyles, Typography } from "@material-ui/core";
import React from "react";
import { getMesa, getPlayer } from "../services/dataaccess";

const useStyles = makeStyles({
  base: {
    borderColor: "#FFFFFF",
    borderWidth: "2px",
    borderStyle: "dashed dashed dashed dashed",
    margin: "10px 2px",
    padding: "10px 10px",
    flexGrow: 1,
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "space-around",
    alignItems: "stretch",
    alignContent: "space-around",
  },
  title: {
    color: "#FFFFFF",
  },
  centerTitle: {
    color: "#FFFFFF",
    flexGrow: 1,
    textAlign: "end",
  },

  titleYellow: {
    color: "#F4C53E",
  },
  centerTitleYellow: {
    color: "#F4C53E",
    flexGrow: 1,
    textAlign: "end",
  },
});

const InfoMesa = ({ user, jogoIniciado }) => {
  const classes = useStyles();
  const [vrMesa, setVrMesa] = React.useState(0);
  const [vrBolso, setVrBolso] = React.useState(0);
  const [vrTurno, setVrTurno] = React.useState(0);

  const syncCards = () =>
    getMesa((mesa) => {
      setVrMesa(mesa.vrMesa);
      setVrTurno(mesa.vrTurno);
    });

  const syncPlayer = (UID) =>
    getPlayer(UID, (value) => value?.vrBolso && setVrBolso(value.vrBolso));

  React.useEffect(() => syncCards(), []);
  React.useEffect(() => syncPlayer(user.UID), [user.UID]);

  return (
    <div className={classes.base}>
      {!jogoIniciado ? <Typography variant="h5" className={classes.title}>
        O JOGO AINDA NÃO COMEÇOU
      </Typography> :
      <React.Fragment>
        <Typography variant="h6" className={classes.title}>
          {`Valor Total da Mesa: ${!jogoIniciado ? 0 : vrMesa} 💰`}
        </Typography>
        <Typography variant="h6" className={classes.title}>
          {`Valor da Aposta: ${!jogoIniciado ? 0 : vrTurno} 💰`}
        </Typography>
        <Typography variant="h6" className={classes.titleYellow}>
          {`Minhas Fichas: ${!jogoIniciado ? 0 : vrBolso} 💰`}
        </Typography>
      </React.Fragment>}
    </div>
  );
};

export default InfoMesa;
