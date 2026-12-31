import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {useAuth} from "./authcontext";
import './Authpage.css';

export default function AuthPage() {
  // eslint-disable-next-line no-unused-vars -- will be used by handleLogIn / handleSingUp
  const {setUser}= useAuth();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");


  async function handleLogIn(){

  }


  async function handleSingUp(){

  }


  function handleSubmit(e) {
    e.preventDefault();
    if (isSignUp) {
      handleSingUp();
    } else {
      handleLogIn();
    }
  }



  return (
    <div className='page-box'>

      <div className='homepage-box'>
        <button onClick={() => navigate('/')} className='homepage-butt'>Back to Home Page</button>
      </div>

      <div className='formCard'>
        <div className='TheSecret-box'>
          <label className='TheSecret'>The Secret</label>
        </div>

        <form className={isSignUp ? 'auth-form signup' : 'auth-form'} onSubmit={handleSubmit}>

          {isSignUp && (
            <>
              <input
                className='auth-input'
                type='text'
                placeholder='Name'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                className='auth-input'
                type='text'
                placeholder='Family Name'
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                required
              />
              <input
                className='auth-input'
                type='text'
                placeholder='Street Address'
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                required
              />
              <input
                className='auth-input'
                type='text'
                placeholder='City'
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
              <input
                className='auth-input full-row'
                type='tel'
                placeholder='Phone Number'
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </>
          )}

          <input
            className='auth-input full-row'
            type='email'
            placeholder='Email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className='auth-input full-row'
            type='password'
            placeholder='Password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type='submit' className='auth-submit full-row'>
            {isSignUp ? 'Sign Up' : 'Log In'}
          </button>

          <p className='auth-switch full-row'>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <span onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? 'Log in' : 'Sign up'}
            </span>
          </p>

        </form>

      </div>


    </div>



  );
}
