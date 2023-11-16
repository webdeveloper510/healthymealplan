import { Meteor } from 'meteor/meteor';


import sendEmail from '../../../modules/server/send-email';

export default (options) => {
  const applicationName = 'Vittle';
  const firstName = options.firstName;
  const emailAddress = options.email;
  const totalMeals = options.totalMeals;


  return sendEmail({
    to: process.env.NODE_ENV == "development" ? 'jivanyesh@gmail.com' : emailAddress,
    from: `${applicationName} <support@vittle.ca>`,
    subject: `We are experiencing delays delivering your ${applicationName} order`,
    template: 'delivery-delayed',
    templateVars: {
      applicationName,
      firstName,
      totalMeals,
    },
  }).catch((error) => {
    throw new Meteor.Error('500', `${error}`);
  });
};
