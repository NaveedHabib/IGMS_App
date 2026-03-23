export class Logo {
    public name!: string;
    public type!: string;
    public description!: string | null;
    public url!: string;
}

export class PartnerItem {
    public id!: string;
    public name!: string;
    public website!: string;
    public content!: string;
    public logo!: Logo;
}

export class DetailPartnerItem {
    public id!: string;
    public category!: DetailCategory[];
    public name!: string;
    public website!: string;
    public content!: string;
    public logo!: Logo;
}

export class DetailCategory {
    public codename!: string;
    public name!: string;
}

export class Category {
    public Category!: string;
    public Items!: PartnerItem[];
}

export default class PartnerModel {
    public success!: boolean;
    public data!: Category[];
    public Categories!: string[];
}

export class AllPartnersModel {
    public category!: string;
    public id!: string;
    public name!: string;
    public website!: string;
    public content!: string;
    public logo!: string;
}
