export const assetManifest = {
  characters: {
    michael: '/characters/mike.jpeg',
    jim: '/characters/jim.jpeg',
    dwight: '/characters/Dwight_Schrute.jpg',
    pam: '/characters/pam.jpeg',
    stanley: '/characters/stanley.jpeg',
    ryan: '/characters/ryan.jpeg',
    angela: '/characters/angela.jpeg',
    kevin: '/characters/kevin.jpeg',
    oscar: '/characters/oscar.jpeg',
    kelly: '/characters/Kelly_Kapoor.webp'
  },
  environments: {
    reception: '/assets/environments/reception.webp', bullpen: '/assets/environments/bullpen.webp', michaelOffice: '/assets/environments/michael-office.webp',
    conferenceRoom: '/assets/environments/conference-room.webp', kitchen: '/assets/environments/kitchen.webp', warehouse: '/assets/environments/warehouse.webp', exterior: '/assets/environments/exterior.webp'
  },
  events: { jellyIncident: '/assets/events/jelly-incident.webp', fireDrill: '/assets/events/fire-drill.webp' },
  branding: { logo: '/assets/branding/dunder-mifflin-logo.svg' }
} as const;
