import { collectionSchema } from './collection';
import { destinationSchema } from './destination';
import { hotelScorecardSchema } from './hotelScorecard';
import { placeSchema } from './place';

export const schemaTypes = [destinationSchema, placeSchema, collectionSchema, hotelScorecardSchema];
