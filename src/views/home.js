import React, { useEffect } from "react";
import Navbar from "../components/navbar";
import Cards from "../components/cards";
import Players from "../components/players";
import MyCards from "../components/my-cards";
import Actions from '../components/actions';
import { isPartidaIniciada, auth } from '../services/dataaccess'
import { useAuthState } from "react-firebase-hooks/auth";
import Logs from "../components/logs";


const Home = () => {
  useEffect(() => {
    isPartidaIniciada().then((values) => {
      console.log("------------------------------------");
      console.log(values);
      console.log("------------------------------------");
    });
  }, []);
  const { _, user } = useAuthState(auth);
  return (
    <React.Fragment>
      <Navbar />
      {!!auth.currentUser && (
        <React.Fragment>
          <MyCards />
          <Actions />
          <Players />
          <Logs />
          <Cards />
        </React.Fragment>
      )}
    </React.Fragment>
  );
};

export default Home;
