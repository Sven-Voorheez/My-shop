export default defineNuxtRouteMiddleware((to, from) => {

    if (to.path === '/about') {
        console.log('About page requested')
    }  
    else if (to.path === '/admin') {
        console.log('Admin page requested')
    } 

  
})