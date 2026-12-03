import * as React from "react";
import type { Audience } from "./library";

export const AudienceContext = React.createContext<Audience | undefined>(undefined);
