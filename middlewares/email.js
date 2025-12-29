////////////////////////////////////////////////////////////////////////////////////////////
//IMPORTS
////////////////////////////////////////////////////////////////////////////////////////////

//PACKAGES
//========
const nodemailer = require('nodemailer');
const pug = require('pug');
const htmlToText = require('html-to-text');

////////////////////////////////////////////////////////////////////////////////////////////
//CLASS
////////////////////////////////////////////////////////////////////////////////////////////

module.exports = class Email {
	
	constructor(user, url){
		this.to = user.email;
		this.name = user.name;
		this.url = url;
		this.from = 'no-reply <no-reply@recipe.com>';
	}

	newTransport(){
		//DEVELOPMENT
		if(process.env.NODE_ENV === 'production'){
			//SENDGRID
			return 1;
		}
		return nodemailer.createTransport({
			  host: "smtp.mailtrap.io",
			  port: 2525,
			  auth: {
			    user: "0bc63aa0a0b586",
			    pass: "a1f180226ba462"
			  }
		});		
	}

	async send(template, subject){
		//RENDER HTML BASE ON PUG TEMPLATE
		const html = pug.renderFile(`${__dirname}/../views/emails/${template}.pug`, {name : this.name, url : this.url, subject});
		//DEFINE THE EMAIL OBTIONS
		const mailOptions = {
			from : this.from,
			to : this.to,
			subject, 
			html, 
			text : htmlToText.fromString(html)
		};
		//CREATE A TRANSPORT AND SEND EMAIL
		await this.newTransport().sendMail(mailOptions)
	}

	async sendWelcome(){
		await this.send('welcome', 'Welcome');
	}

	async sendResetPassword(){
		await this.send('reset-password', 'Reset Password.');
	}
}

