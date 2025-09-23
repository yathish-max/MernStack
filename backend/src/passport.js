const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const User = require('./models/User');

module.exports = function(passport) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'GOOGLE_CLIENT_ID',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'GOOGLE_CLIENT_SECRET',
    callbackURL: '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0] && profile.emails[0].value;
      let user = await User.findOne({ provider:'google', providerId: profile.id }) || (email && await User.findOne({ email }));
      if(!user) {
        user = await User.create({
          fullName: profile.displayName,
          email,
          provider: 'google',
          providerId: profile.id
        });
      } else {
        user.provider = 'google';
        user.providerId = profile.id;
        await user.save();
      }
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  }));

  passport.use(new LinkedInStrategy({
    clientID: process.env.LINKEDIN_CLIENT_ID || 'LINKEDIN_CLIENT_ID',
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET || 'LINKEDIN_CLIENT_SECRET',
    callbackURL: '/api/auth/linkedin/callback',
    scope: ['r_emailaddress', 'r_liteprofile'],
    state: true
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0] && profile.emails[0].value;
      let user = await User.findOne({ provider:'linkedin', providerId: profile.id }) || (email && await User.findOne({ email }));
      if(!user) {
        user = await User.create({
          fullName: profile.displayName,
          email,
          provider: 'linkedin',
          providerId: profile.id
        });
      } else {
        user.provider = 'linkedin';
        user.providerId = profile.id;
        await user.save();
      }
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  }));
};
