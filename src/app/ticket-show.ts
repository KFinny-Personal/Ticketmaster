import { createContext, useContext } from "react";
import { defaultTicketShow } from "./events";

export const TicketShowContext = createContext(defaultTicketShow);
export const useTicketShow = () => useContext(TicketShowContext);
