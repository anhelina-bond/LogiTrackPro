export type OperatorStatus = "On-line" | "Off-line";

export interface Operator {
    id: string;
    name: string;
    status: OperatorStatus;
}