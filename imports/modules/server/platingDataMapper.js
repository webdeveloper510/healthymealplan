import Lifestyles from '../../api/Lifestyles/Lifestyles';
import Subscriptions from '../../api/Subscriptions/Subscriptions';
import Restrictions from '../../api/Restrictions/Restrictions';
import Instructions from '../../api/Instructions/Instructions';
import MealPlanner from '../../api/MealPlanner/MealPlanner';
import Plates from '../../api/Plates/Plates';
import Meals from '../../api/Meals/Meals';

import moment from 'moment';


/**
 * Iterates all the lifestyles and fills up the array with objects for table values for each of the meal types.
 *
 */

function setUpLifestyles() {
  const dataByLifestyle = [];

  const lifestyles = Lifestyles.find().fetch();

  lifestyles.forEach((e) => {
    dataByLifestyle.push({
      id: e._id,
      breakfast: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
      lunch: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
      dinner: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
      chefsChoiceBreakfast: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
      chefsChoiceLunch: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
      chefsChoiceDinner: {
        regular: 0,
        athletic: 0,
        bodybuilder: 0,
      },
    });
  });

  return dataByLifestyle;
}

/**
 * Loops through all lifestyles and sets up the dishes (mains and sides) for the next day
 */

function setUpPlates(lifestyles, nextDay) {
  const lifestylePlates = [];
  // console.log('Inside setup PLATEs');

  // console.log(lifestyles);
  // console.log(nextDay);

  lifestyles.forEach((e) => {
    const currentLifestylePlates = {
      _id: e.id,
      plates: [],
    };

    const plates = MealPlanner.aggregate([
      {
        $match: { lifestyleId: e.id, onDate: nextDay },
      },
      {
        $lookup: { from: 'Plates', localField: 'plateId', foreignField: '_id', as: 'plate' },
      },
      {
        $lookup: { from: 'Instructions', localField: 'plate.instructionId', foreignField: '_id', as: 'instruction' },
      },
      { $unwind: '$plate' },
      { $unwind: { path: '$instruction', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          mealId: 1,
          plate: {
            _id: 1,
            title: 1,
            subtitle: 1,
            mealType: 1,
            nutritional: 1,
            ingredients: {
              _id: 1,
              title: 1,
            },
          },
          instruction: {
            title: 1,
            description: 1,
          },
        },
      },
    ]);

    // console.log('plates for this lifestyle');
    // console.log(plates);

    currentLifestylePlates.plates.push(plates);

    lifestylePlates.push(currentLifestylePlates);
  });

  return lifestylePlates;
}

/**
 *
 * @param {SubscriptionsAggregation} aggregatedSubs
 * @param {Moment Date} currentDay
 */
export default function platingDataMapper(aggregatedSubs, currentDay) {
  this.dataByLifestyle = setUpLifestyles();
  this.dataByCustomer = [];
  this.dataLabels = [];
  this.platingDate = currentDay;
  this.dataPlatesPerLifestyle = setUpPlates(this.dataByLifestyle, moment(currentDay).add(1, 'd').format('YYYY-MM-DD'));
  // this.platingDay with 0 = sunday & 6 = saturday
  this.platingDay = moment(currentDay).day();

  // console.log(this.dataByLifestyle);

  // console.log(currentDay);
  // console.log(`Plating day${this.platingDay}`);

  this.appendDataToLifestyle = function (scheduleDays, lifestyleIndex) {
    // console.log('INSIDE APPEND DATA TO LIFESTYLE');
    // console.log(lifestyleIndex);
    // console.log(this.dataByLifestyle[lifestyleIndex]);
    // console.log('Schedule array');

    scheduleDays.forEach((e) => {
      // console.log(e);

      if (e.breakfast.active) {
        this.dataByLifestyle[lifestyleIndex].breakfast[e.breakfast.portions] += parseInt(e.breakfast.quantity, 10);
      }

      if (e.lunch.active) {
        this.dataByLifestyle[lifestyleIndex].lunch[e.lunch.portions] += parseInt(e.lunch.quantity, 10);
      }

      if (e.dinner.active) {
        this.dataByLifestyle[lifestyleIndex].dinner[e.dinner.portions] += parseInt(e.dinner.quantity, 10);
      }

      if (e.chefsChoiceBreakfast.active) {
        this.dataByLifestyle[lifestyleIndex].chefsChoiceBreakfast[e.chefsChoiceBreakfast.portions] += parseInt(e.chefsChoiceBreakfast.quantity, 10);
      }

      if (e.chefsChoiceLunch.active) {
        this.dataByLifestyle[lifestyleIndex].chefsChoiceLunch[e.chefsChoiceLunch.portions] += parseInt(e.chefsChoiceLunch.quantity, 10);
      }

      if (e.chefsChoiceDinner.active) {
        this.dataByLifestyle[lifestyleIndex].chefsChoiceDinner[e.chefsChoiceDinner.portions] += parseInt(e.chefsChoiceDinner.quantity, 10);
      }
    });
  };

  this.appendDataToCustomers = function (scheduleDays, customer, delivery, pairing = null) {
    const lifestyleActual = Lifestyles.findOne({ _id: customer.lifestyle });

    const customerToAdd = {
      _id: customer._id,
      name: `${customer.profile.name.first} ${customer.profile.name.last ? customer.profile.name.last : ''}`,
      birthday: customer.profile.hasOwnProperty('birthday') ? customer.profile.birthday : null,

      restrictions: null,
      specificRestrictions: customer.specificRestrictions,
      preferences: [],

      lifestyleId: customer.lifestyle,
      lifestyleName: lifestyleActual.title,
      lifestyleRestrictions: null,

      breakfast: 0,
      athleticBreakfast: 0,
      bodybuilderBreakfast: 0,
      breakfastPlate: null,

      lunch: 0,
      athleticLunch: 0,
      bodybuilderLunch: 0,
      lunchPlate: null,

      dinner: 0,
      athleticDinner: 0,
      bodybuilderDinner: 0,
      dinnerPlate: null,

      chefsChoiceBreakfast: 0,
      athleticChefsChoiceBreakfast: 0,
      bodybuilderChefsChoiceBreakfast: 0,
      chefsChoiceBreakfastPlate: null,

      chefsChoiceLunch: 0,
      athleticChefsChoiceLunch: 0,
      bodybuilderChefsChoiceLunch: 0,
      chefsChoiceLunchPlate: null,

      chefsChoiceDinner: 0,
      athleticChefsChoiceDinner: 0,
      bodybuilderChefsChoiceDinner: 0,
      chefsChoiceDinnerPlate: null,

      schedule: customer.schedule,
      delivery,
      scheduleDays,
      platingNotes: customer.platingNotes,
      pairing,
    };

    scheduleDays.forEach((e) => {
      if (e.breakfast.active) {
        if (e.breakfast.portions == 'athletic') {
          customerToAdd.athleticBreakfast += parseInt(e.breakfast.quantity, 10);
        } else if (e.breakfast.portions == 'bodybuilder') {
          customerToAdd.bodybuilderBreakfast += parseInt(e.breakfast.quantity, 10);
        } else if (e.breakfast.portions == 'regular') {
          customerToAdd.breakfast += parseInt(e.breakfast.quantity, 10);
        }
      }

      if (e.lunch.active) {
        if (e.lunch.portions == 'athletic') {
          customerToAdd.athleticLunch += parseInt(e.lunch.quantity, 10);
        } else if (e.lunch.portions == 'bodybuilder') {
          customerToAdd.bodybuilderLunch += parseInt(e.lunch.quantity, 10);
        } else if (e.lunch.portions == 'regular') {
          customerToAdd.lunch += parseInt(e.lunch.quantity, 10);
        }
      }

      if (e.dinner.active) {
        if (e.dinner.portions == 'athletic') {
          customerToAdd.athleticDinner += parseInt(e.dinner.quantity, 10);
        } else if (e.dinner.portions == 'bodybuilder') {
          customerToAdd.bodybuilderDinner += parseInt(e.dinner.quantity, 10);
        } else if (e.dinner.portions == 'regular') {
          customerToAdd.dinner += parseInt(e.dinner.quantity, 10);
        }
      }

      if (e.chefsChoiceBreakfast.active) {
        if (e.chefsChoiceBreakfast.portions == 'athletic') {
          customerToAdd.athleticChefsChoiceBreakfast += parseInt(e.chefsChoiceBreakfast.quantity, 10);
        } else if (e.chefsChoiceBreakfast.portions == 'bodybuilder') {
          customerToAdd.bodybuilderChefsChoiceBreakfast += parseInt(e.chefsChoiceBreakfast.quantity, 10);
        } else if (e.chefsChoiceBreakfast.portions == 'regular') {
          customerToAdd.chefsChoiceBreakfast += parseInt(e.chefsChoiceBreakfast.quantity, 10);
        }
      }

      if (e.chefsChoiceLunch.active) {
        if (e.chefsChoiceLunch.portions == 'athletic') {
          customerToAdd.athleticChefsChoiceLunch += parseInt(e.chefsChoiceLunch.quantity, 10);
        } else if (e.chefsChoiceLunch.portions == 'bodybuilder') {
          customerToAdd.bodybuilderChefsChoiceLunch += parseInt(e.chefsChoiceLunch.quantity, 10);
        } else if (e.chefsChoiceLunch.portions == 'regular') {
          customerToAdd.chefsChoiceLunch += parseInt(e.chefsChoiceLunch.quantity, 10);
        }
      }

      if (e.chefsChoiceDinner.active) {
        if (e.chefsChoiceDinner.portions == 'athletic') {
          customerToAdd.athleticChefsChoiceDinner += parseInt(e.chefsChoiceDinner.quantity, 10);
        } else if (e.chefsChoiceDinner.portions == 'bodybuilder') {
          customerToAdd.bodybuilderChefsChoiceDinner += parseInt(e.chefsChoiceDinner.quantity, 10);
        } else if (e.chefsChoiceDinner.portions == 'regular') {
          customerToAdd.chefsChoiceDinner += parseInt(e.chefsChoiceDinner.quantity, 10);
        }
      }
    });

    if (customer.restrictions.length > 0) {
      customerToAdd.restrictions = Restrictions.find({ _id: { $in: customer.restrictions } }).fetch();
    }

    if (lifestyleActual.restrictions.length > 0) {
      customerToAdd.lifestyleRestrictions = Restrictions.find({ _id: { $in: lifestyleActual.restrictions } }).fetch();
    }

    if (customer.hasOwnProperty('preferences') && customer.preferences != null) {
      if (customer.preferences.length > 0) {
        customerToAdd.preferences = customer.preferences.map(e => ({ _id: e._id, title: e.title }));
      }
    }

    this.dataByCustomer.push(customerToAdd);
  };

  for (let i = 0; i < aggregatedSubs.length; i++) {
    const subscription = aggregatedSubs[i];
    const delivery = subscription.delivery;

    // console.log(`Subscription ID: ${subscription._id}`);
    // console.log('Complete Schedule');
    // console.log(subscription.completeSchedule);


    subscription.customers.forEach((customer) => {
      // console.log('Customer from sub');
      // console.log(customer.platingNotes);
      const customerId = customer._id;
      const customerSchedule = customer.schedule;
      const customerLifestyleId = customer.lifestyle;
      const lifestyleIndex = this.dataByLifestyle.findIndex(e => e.id === customerLifestyleId);
      // console.log(customerId);

      for (let index = 0; index < delivery.length; index++) {
        const e = delivery[index];
        const previousDay = delivery[index - 1];
        const dayBeforeYesterday = delivery[index - 2];
        const nextDay = index < 6 ? delivery[index + 1] : null;
        const dayAfterTomorrow = index < 5 ? delivery[index + 2] : null;

        if (e === 'false' || e === '') {
          continue;
        }

        if (index === 0) {
          if (e === 'nightBefore') {
            if (nextDay === 'nightBeforePaired' && dayAfterTomorrow === 'nightBeforePaired') {
              // set delivery for monday tuesday and wednesday as sunday night
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[1], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[1], customerSchedule[2]], customer, delivery, 3);
              }
              // set cooking as sunday
            } else if (nextDay === '' && dayAfterTomorrow === 'nightBeforePaired') {
              // set delivery for monday and wednesday as sunday night
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[2]], customer, delivery, 2);
              }

              // set cooking as sunday
            } else if (nextDay === 'nightBeforePaired') {
              // set delivery for monday and tuesday as sunday night
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[1]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[1]], customer, delivery, 2);
              }
              // set cooking as sunday
            } else {
              // set delivery for monday as sunday night
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0]], customer, delivery);
              }
              // set cooking as sunday
            }
          } else if (e === 'dayOf') {
            if (nextDay === 'dayOfPaired' && dayAfterTomorrow === 'dayOfPaired') {
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[1], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[1], customerSchedule[2]], customer, delivery, 3);
              }
              // set cooking for sunday
            } else if (nextDay === '' && dayAfterTomorrow === 'dayOfPaired') {
              // set delivery for monday and wednesday as monday day

              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[2]], customer, delivery, 2);
              }
              // summation of monday and wednesday meals
              // set cooking for sunday
            } else if (nextDay === 'dayOfPaired') {
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0], customerSchedule[1]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0], customerSchedule[1]], customer, delivery, 2);
              }
              // set cooking as sunday
            } else {
              // set delivery for monday as monday day
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[0]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[0]], customer, delivery);
              }
              // sumation of monday meals
              // set cooking as sunday
            }
          }
        } // monday

        if (index === 1) {
          if (e === 'nightBefore') {
            if (nextDay === 'nightBeforePaired' && dayAfterTomorrow === 'nightBeforePaired') {
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[2], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[2], customerSchedule[3]], customer, delivery, 3);
              }
              // set cooking as monday
            } else if (nextDay === '' && dayAfterTomorrow === 'nightBeforePaired') {
              // set delivery for tuesday and thursday as monday night
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[3]], customer, delivery, 2);
              }
              // summation of tuesday and thursday mealss
              // set cooking as monday
            } else if (nextDay === 'nightBeforePaired') {
              // set delivery for tuesday and wednesday as monday night
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[2]], customer, delivery, 2);
              }
              // summation of tuesday and wednesday meals
              // set cooking as monday
            } else {
              // set delivery for tuesday as monday night
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1]], customer, delivery);
              }
              // summation of tuesday meals
              // set cooking as monday
            }
          } else if (e === 'dayOf') {
            // set delivery as tuesday day

            if (nextDay === 'dayOfPaired' && dayAfterTomorrow === 'dayOfPaired') {
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[2], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[2], customerSchedule[3]], customer, delivery, 3);
              }
              // set cooking as monday
            } else if (nextDay === '' && dayAfterTomorrow === 'dayOfPaired') {
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[3]], customer, 2);
              }
              // set cooking as monday
            } else if (nextDay === 'dayOfPaired') {
              // set delivery for tuesday and wednesday as tuesday day
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[2]], customer, delivery, 2);
              }
              // summation of tuesday and wednesday meals
              // set cooking as monday
            } else {
              // set delivery for tuesday as tuesday day
              if (this.platingDay == 1) {
                this.appendDataToLifestyle([customerSchedule[1]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1]], customer, delivery);
              }
              // set cooking as monday
            }
          } else if (e === 'sundayNight') {
            // set delivery for tuesday as sunday night
            if (this.platingDay == 0) {
              this.appendDataToLifestyle([customerSchedule[1]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[1]], customer, delivery);
            }
            // set cooking as sunday
          } else if (e === 'dayOfMonday') {

            // set delivery for tuesday and wednesday as monday day
            if (nextDay == 'dayOfPaired') {

              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[1], customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1], customerSchedule[2]], customer, delivery, 2);
              }

            } else {
              // set delivery for tuesday as monday day
              if (this.platingDay == 0) {
                this.appendDataToLifestyle([customerSchedule[1]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[1]], customer, delivery);
              }
            }// set cooking as sunday
          }
        } // tuesday

        if (index === 2) {
          if (e === 'nightBefore') {
            if (nextDay === 'nightBeforePaired' && dayAfterTomorrow === 'nightBeforePaired') {
              // set delivery for wednesday, thursday and friday as tuesday night
              // summation of wednesday thursday and friday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[3], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[3], customerSchedule[4]], customer, delivery, 3);
              }
              // set cooking as tuesday
            } else if (nextDay === '' && dayAfterTomorrow === 'nightBeforePaired') {
              // set delivery for wednesday and friday as tuesday night
              // summation of wednesday and friday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[4]], customer, delivery, 2);
              }

              // set cooking as tuesday
            } else if (nextDay === 'nightBeforePaired') {
              // set delivery for wednesday and thursday as tuesday night
              // summation of wednesday and thursay meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[3]], customer, delivery, 2);
              }
              // set cooking as tuesday
            } else {
              // set delivery for wendesday as tuesday night
              // summation of wednesday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
              }
              // set cooking as tuesday
            }
          } else if (e === 'dayOf') {
            if (nextDay === 'dayOfPaired' && dayAfterTomorrow === 'dayOfPaired') {
              // set delivery for wednesday, thursday and friday as wednesday day
              // summation of wednesday thursday and friday meals
              // set cooking as tuesday
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[3], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[3], customerSchedule[4]], customer, delivery, 3);
              }
            } else if (nextDay === '' && dayAfterTomorrow === 'dayOfPaired') {
              // set delivery for wednesday and friday as wednesday day
              // summation of wednesday and friday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[4]], customer, delivery, 2);
              }
              // set cooking as tuesday
            } else if (nextDay === 'dayOfPaired') {
              // set delivery for wednesday and thursday as wednesday day
              // summation of wednesday and thursday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2], customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2], customerSchedule[3]], customer, delivery, 2);
              }
              // set cooking as tuesday
            } else {
              // set delivery for wednesday as wednesday day
              // summation of wednesday meals
              if (this.platingDay == 2) {
                this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
              }
              // set cooking as tuesday
            }
          } else if (e === 'sundayNight') {
            // set delivery for wednesday as sunday night
            // summation of wednesday meals
            if (this.platingDay == 0) {
              this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
            }
            // set cooking as sunday
          } else if (e === 'dayOfMonday') {
            // set delivery for wednesday as monday day
            // summation of wednesday meals
            if (this.platingDay == 0) {
              this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
            }
            // set cooking as sunday
          } else if (e === 'nightBeforeMonday') {
            // set delivery for wednesday as monday night
            // summation of wednesday meals
            if (this.platingDay == 1) {
              this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
            }
            // set cooking as monday
          } else if (e === 'dayOfTuesday') {
            // set delivery for wednesday as tuesday day
            // summation of wednesday meals
            if (this.platingDay == 1) {
              this.appendDataToLifestyle([customerSchedule[2]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[2]], customer, delivery);
            }
            // set cooking as monday
          }
        } // wednesday

        if (index === 3) {
          if (e === 'nightBefore') {
            if (nextDay === 'nightBeforePaired') {
              // set delivery for thursday and friday as wednesday night
              // summation
              // set cooking as wednesday
              if (this.platingDay == 3) {
                this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery, 2);
              }
            } else {
              // set delivery for thursday as wednesday night
              // summation
              if (this.platingDay == 3) {
                this.appendDataToLifestyle([customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[3]], customer, delivery);
              }
              // set cooking as wednesday
            }
          } else if (e === 'dayOf') {
            if (nextDay === 'dayOfPaired') {
              // set delivery for thursday and friday as thursday day
              if (this.platingDay == 3) {
                this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery, 2);
              }
              // set cooking as wednesday
            } else {
              // set delivery for thursday as thursday day
              if (this.platingDay == 3) {
                this.appendDataToLifestyle([customerSchedule[3]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[3]], customer, delivery);
              }
              // set cooking as wednesday
            }
          } else if (e === 'mondayNight') {
            // set delivery for thursday as monday night

            if (this.platingDay == 1) {
              this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery);
            }
            // set cooking as monday
          } else if (e === 'dayOfTuesday') {
            // set delivery for thursday as tuesday day
            if (this.platingDay == 1) {
              this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery);
            }
            // set cooking as monday
          } else if (e === 'nightBeforeTuesday') {
            // set delivery for thursday as tuesday night
            if (this.platingDay == 2) {
              this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery);
            }

            // set cooking as tuesday
          } else if (e === 'dayOfWednesday') {
            // set delivery for thursday as wednesday day

            if (this.platingDay == 2) {
              this.appendDataToLifestyle([customerSchedule[3], customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[3], customerSchedule[4]], customer, delivery);
            }

            // set cooking as tuesday
          }
        } // thursday

        if (index === 4) {
          if (e === 'nightBefore') {
            if (nextDay == 'nightBeforeThursday') {
              // set delivery to friday, saturday and sundays to thursday night
              // summation of friday, saturday and sundays meals
              // set cooking for fri, sat and sun to thursday

              if (this.platingDay == 4) {
                this.appendDataToLifestyle([customerSchedule[4], customerSchedule[5], customerSchedule[6]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[4], customerSchedule[5], customerSchedule[6]], customer, delivery, 3);
              }
            } else if (this.platingDay == 4) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
          } else if (e === 'dayOf') {
            if (nextDay == 'dayOfFriday' || nextDay == 'dayOf') {
              if (this.platingDay == 4) {
                this.appendDataToLifestyle([customerSchedule[4], customerSchedule[5], customerSchedule[6]], lifestyleIndex);
                this.appendDataToCustomers([customerSchedule[4], customerSchedule[5], customerSchedule[6]], customer, delivery, 2);
              }
            } else if (this.platingDay == 4) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
          } else if (e === 'tuesdayNight') {
            // set delivery for friday as tuesday night
            if (this.platingDay == 2) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
            // set cooking as tuesday
          } else if (e === 'dayOfWednesday') {
            // set delivery for friday as wednesday day

            if (this.platingDay == 2) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
            // set cooking as tuesday
          } else if (e === 'nightBeforeWednesday') {
            // set delivery for friday as wednesday night
            if (this.platingDay == 3) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
            // set cooking as wednesday
          } else if (e === 'dayOfThursday') {
            // set delivery for friday as thursday day

            if (this.platingDay == 3) {
              this.appendDataToLifestyle([customerSchedule[4]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[4]], customer, delivery);
            }
            // set cooking as wednesday
          }
        } // friday

        if (index === 5) {
          if (e === 'nightBeforeThursday' && previousDay != 'nightBefore') {
            // set delivery for saturday-sunday as thursday night

            if (this.platingDay == 4) {
              this.appendDataToLifestyle([customerSchedule[5], customerSchedule[6]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[5], customerSchedule[6]], customer, delivery);
            }
            // set cooking as thursday
          } else if ((e === 'dayOfFriday' || e === 'dayOf') && previousDay != 'dayOf') {
            // set delivery for saturday-sunday as friday day

            if (this.platingDay == 4) {
              this.appendDataToLifestyle([customerSchedule[5], customerSchedule[6]], lifestyleIndex);
              this.appendDataToCustomers([customerSchedule[5], customerSchedule[6]], customer, delivery);
            }

            // set cooking as thursday
          }
        } // saturday-sunday
      } // for delivery
    }); // for each customers
  }
  // aggregated subs

  // console.log(this.dataByLifestyle);

  return {
    tableData: this.dataByLifestyle,
    userData: this.dataByCustomer,
    plates: this.dataPlatesPerLifestyle,
  };
}
