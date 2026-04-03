export type GateType = "entry" | "exit";

export interface Gate {
  id: string;
  type: GateType;
  conditions: string[];
  required: boolean;
}
