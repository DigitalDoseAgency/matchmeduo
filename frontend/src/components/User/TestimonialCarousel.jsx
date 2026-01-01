import React from 'react';
import Carousel from '../shared/Carousel';

const TestimonialCarousel = () => {
  const testimonials = [
    {
      name: "Sarah Johnson",
      location: "New York, USA",
      text: "MatchMeDuo helped me find the perfect travel companion for my solo trip to Japan. We had similar interests and budget, making the experience unforgettable!",
      rating: 5,
    },
    {
      name: "Mike Chen",
      location: "Toronto, Canada",
      text: "I was nervous about traveling with a stranger, but the verification process gave me confidence. Found an amazing hiking buddy for my Nepal adventure!",
      rating: 5,
    },
    {
      name: "Emma Rodriguez",
      location: "Barcelona, Spain",
      text: "The AI matching is incredible! Connected with someone who shared my love for photography and food. Our European tour was absolutely perfect.",
      rating: 5,
    },
  ];

  const renderTestimonial = (testimonial) => (
    <div className="p-8 bg-white rounded-2xl">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          {[...Array(testimonial.rating)].map((_, i) => (
            <span key={i} className="text-yellow-400 text-xl">★</span>
          ))}
        </div>
        <p className="text-lg text-accent mb-6 italic">"{testimonial.text}"</p>
        <div>
          <h4 className="font-bold text-primary">{testimonial.name}</h4>
          <p className="text-sm text-accent">{testimonial.location}</p>
        </div>
      </div>
    </div>
  );

  return (
    <Carousel 
      items={testimonials}
      renderItem={renderTestimonial}
      showArrows={true}
      showDots={true}
      autoPlay={false}
    />
  );
};

export default TestimonialCarousel;