import { Container, makeStyles, Typography } from "@material-ui/core";
import React from "react";
import { getPlayer } from "../services/dataaccess";
import DeckCard from "./deck-card";

const useStyles = makeStyles({
  base: {
    borderColor: "#FFFFFF",
    borderWidth: "2px",
    borderStyle: "dashed none dashed dashed",
    padding: "10px 10px",
  },
  myCards: { display: "flex" },
  title: { color: "#FFFFFF" },
});

const MyCards = ({ user, jogoIniciado }) => {
  const classes = useStyles();
  const [cartas, setCartas] = React.useState([]);
  const syncCards = (UID) =>
    getPlayer(UID, (values) => setCartas(values?.cartas));

  React.useEffect(() => syncCards(user.UID), [user.UID]);

  return (
    <div className={classes.base}>
      <Typography variant="h6" className={classes.title}>
        Minhas Cartas
      </Typography>
      <Container className={classes.myCards}>
        { jogoIniciado && ( cartas?.map ? (
            cartas.map((carta, i) => (
              <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
            ))
          ) : (<DeckCard naipe="?" value="?" />) )
        }

        { (!jogoIniciado) && 
          <React.Fragment>
            <DeckCard naipe="🤣" value="😂" />
            <DeckCard naipe="🤣" value="😂" />
          </React.Fragment>}
      </Container>
    </div>
  );
};
export default MyCards;
