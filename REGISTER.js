const signUpButton=document.getElementById('signUpButton');
const signInButton=document.getElementById('signInButton');
const signInForm=document.getElementById('signIn');
const signUpForm=document.getElementById('signup');
const forgotPasswordForm=document.getElementById('forgotPassword');
const forgotPasswordLink=document.getElementById('forgotPasswordLink');
const backToSignInButton=document.getElementById('backToSignInButton');
const submitForgotPassword=document.getElementById('submitForgotPassword');

signUpButton.addEventListener('click',function(){
    signInForm.style.display="none";
    signUpForm.style.display="block";
    forgotPasswordForm.style.display="none";
})
signInButton.addEventListener('click', function(){
    signInForm.style.display="block";
    signUpForm.style.display="none";
    forgotPasswordForm.style.display="none";
})

// Forgot Password Event Listeners
forgotPasswordLink.addEventListener('click', function(e){
    e.preventDefault();
    signInForm.style.display="none";
    signUpForm.style.display="none";
    forgotPasswordForm.style.display="block";
})

backToSignInButton.addEventListener('click', function(){
    forgotPasswordForm.style.display="none";
    signInForm.style.display="block";
    signUpForm.style.display="none";
})