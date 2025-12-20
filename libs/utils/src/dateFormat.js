import { format, isYesterday, isToday } from 'date-fns';

export function formatDiscussionDate(date) {
  let fomatedDate;
  if (isToday(date)) {
    fomatedDate = 'Today';
  } else if (isYesterday(date)) {
    fomatedDate = 'Yesterday';
  } else {
    fomatedDate = format(date, 'P');
  }
  return fomatedDate;
}

export function formatMsgTime(date) {
  return format(date, 'p').split(' ')[0];
}

export function formatISODate(date) {
  if (!date) return '';

  let newDate = new Date(date).toISOString().split('T')[0];
  return newDate;
}

export function formatBirthday(date) {
  return format(date, 'PPP').split(',').join();
}

export function formatJoinDate(date) {
  let formatedDate = format(date, 'PPP').split(' ');
  return formatedDate[0] + ' ' + formatedDate[2];
}
