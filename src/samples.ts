import {makeVehicle, Vehicle, Member} from './logic';
// Sample listings, labelled as samples everywhere they show. Prices and mileages are made up for layout.
const S = (o: Partial<Vehicle>, art: number, status: Vehicle['status'], assignee = '') => makeVehicle({sample: true, art, status, assignee, ...o, id: 'sample-' + (o.model ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-')});
export const SAMPLE_VEHICLES = (): Vehicle[] => [
  S({make: 'Alfa Romeo', model: 'Spider 1600', year: 1971, mileage: 41300, fuel: 'Petrol', transmission: 'Manual', drivetrain: 'RWD', colour: 'Rosso Corsa', power: '109 PS', engine: '1.6L', doors: 2, price: 28500}, 0, 'listed'),
  S({make: 'Land Rover', model: 'Defender 90', year: 1998, mileage: 71200, fuel: 'Diesel', transmission: 'Manual', drivetrain: '4WD', colour: 'Coniston Green', power: '111 PS', engine: '2.5L', doors: 3, price: 33750}, 1, 'listed'),
  S({make: 'Mercedes-Benz', model: '560 SEC', year: 1987, mileage: 63400, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Black', power: '300 PS', engine: '5.6L', doors: 2, price: 36400}, 2, 'waiting'),
  S({make: 'Porsche', model: '911 Carrera 4 GTS', year: 2023, mileage: 12650, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'AWD', colour: 'Agate Grey Metallic', power: '541 PS', engine: '3.6L', doors: 2, vin: 'WP0ZZZ99ZPS654321', price: 137500}, 3, 'waiting'),
  S({make: 'Porsche', model: '718 Cayman S', year: 2021, mileage: 19800, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Racing Yellow', power: '350 PS', engine: '2.5L', doors: 2, price: 58900}, 4, 'assigned', 'm2'),
  S({make: 'Porsche', model: '911 Carrera S', year: 2021, mileage: 16300, fuel: 'Petrol', transmission: 'Automatic', drivetrain: 'RWD', colour: 'Carrara White', power: '450 PS', engine: '3.0L', doors: 2, price: 118750}, 0, 'listed'),
];
export const SAMPLE_TEAM: Member[] = [{id: 'm1', name: 'Sample member A', role: 'Sales'}, {id: 'm2', name: 'Sample member B', role: 'Content'}];
