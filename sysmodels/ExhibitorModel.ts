export class ExhibitorModel {
    public id!: string;
    public company_name!: string;
    public company_logo!: string;
    public company_email!: string;
    public country!: string;
    public company_contact_no!: string;
    public company_website!: string;
    public company_address!: string;
    public company_brief!: string;
    public stand_no!: string;
    public project_interest!: string;
    public fascia_name!: string;
    public linkedin!: string;
    public ExhibitorReferenceCode!: string;
    
    public products!: ProductsViewModel[];
    public brochures!: BrochureViewModel[];
    public press_releases!: BrochureViewModel[];
}

export class ProductsViewModel {
    public id!: number;
    public name!: string;
    public image!: string;
}

export class BrochureViewModel {
    public id!: number;
    public name!: string;
    public link!: string;
}
