export default class GenericModel {
    public Day!: GenericDataModel[];
    public Portfolio!: GenericDataModel[];
}

export class GenericDataModel {
    public Label!: string;
    public Value!: string;
}