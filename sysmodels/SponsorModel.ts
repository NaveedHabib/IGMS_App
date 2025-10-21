export class Sponsor {
    public id!: string;
    public pagetitle!: string;
    public name!: string;
    public logo!: string;
    public content!: string;
    public website!: string;
    public sponsorType!: string;
}

export default class SponsorsResponse {
    public success!: boolean;
    public data!: Sponsor[];
}

export class AllSponsorsResponse {
    public success!: boolean;
    public data!: SponsorCategory[];
    public Categories!: string[];
}

export class SponsorCategory {
    public Category!: string;
    public Items!: Sponsor[];
}
