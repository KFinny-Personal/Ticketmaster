import { createContext, useContext } from "react";
import { catalog } from "./events";

export const TicketShowContext = createContext(catalog[0]);
export const useTicketShow = () => useContext(TicketShowContext);
