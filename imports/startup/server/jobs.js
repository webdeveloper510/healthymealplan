import { Meteor } from 'meteor/meteor';
import Jobs from '../../api/Jobs/Jobs';

Jobs.startJobServer();

// Jobs.setLogStream(process.stdout.error);