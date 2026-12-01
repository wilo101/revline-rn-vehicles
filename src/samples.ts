import {makeVehicle, Vehicle, Member} from './logic';
// Sample listings, labelled as samples everywhere they show. Prices and mileages are made up for layout.
const S = (o: Partial<Vehicle>, art: number, status: Vehicle['status'], assignee = '') => makeVehicle({sample: true, art, status, assignee, ...o, id: 'sample-' + (o.model ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-')});
export const SAMPLE_VEHICLES = (): Vehicle[] => [
  S({make: 'Jaguar', model: 'E-Type Series 1', year: 1967, mileage: 58200, fuel: 'Petrol', transmission: 'Manual', drivetrain: 'RWD', colour: 'Opalescent Silver', power: '265 PS', engine: '4.2L', doors: 2, price: 119995}, 0, 'listed'),
  S({make: 'Land Rover', model: 'Defender 90', year: 1996, mileage: 86500, fuel: 'Diesel', transmission: 'Manual', drivetrain: '4WD', colour: 'Bonatti Grey', power: '111 PS', engine: '2.5L', doors: 3, price: 39950}, 1, 'listed'),
  S({make: 'Mercedes-Benz', model: '560 SEC', year: 1989, mileage: 52800, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Black', power: '300 PS', engine: '5.6L', doors: 2, price: 42995}, 2, 'waiting'),
  S({make: 'Porsche', model: '911 Carrera 4 GTS', year: 2024, mileage: 8420, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'AWD', colour: 'Gentian Blue Metallic', power: '541 PS', engine: '3.6L', doors: 2, vin: 'WP0ZZZ99ZRS123456', price: 142800}, 3, 'waiting'),
  S({make: 'Porsche', model: '718 Cayman S', year: 2022, mileage: 14100, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Racing Yellow', power: '350 PS', engine: '2.5L', doors: 2, price: 64995}, 4, 'assigned', 'm2'),
  S({make: 'Porsche', model: '911 Carrera S', year: 2022, mileage: 11800, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Carrara White', power: '450 PS', engine: '3.0L', doors: 2, price: 129995}, 0, 'listed'),
];
export const SAMPLE_TEAM: Member[] = [{id: 'm1', name: 'Sample member A', role: 'Sales'}, {id: 'm2', name: 'Sample member B', role: 'Content'}];
